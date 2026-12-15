This file is my braindump for this project. Will include notes on my
understanding of all the features, updates and tradeoffs. Agents have been
instructed to not touch this file, it is all my thoughts and reviews of the
project at each incremental step.

### step 1

- setting up big.js. This is a dependency that will help with large numbers,
  high precision decimals and the maths required to manipulate them.
  - The reasoning behind this is that javascript (and computers in general)
    cannot store certain numbers with perfect accuracy using finite floating
    data types. This is because binary is a base 2 system, so numbers like 0.1
    do not have a neat binary representation (it goes on forever).
  - It would be like trying to represent 1/3 with a base 10 system (decimals).
    0.3333...
  - In javascript, the digits needed to represent a number like 0.1 exceeds the
    64 bits assigned to numbers. This means trying to use vanilla javascript for
    calculations may introduce some rounding errors.
  - What big.js does to solve this is it converts numbers into a string and
    stores each digit in an array. By extracting the integers from a number (big
    or small), javascript can accurately represent and compute them since
    integers can be described nicely by binary. Once the computations are done,
    big.js can revert the numbers back using the sign and exponent that it knows
    about the number.
  - e.g., 0.1 + 0.2 might extract the 1 from 0.1, 2 from 0.2, add them, then
    apply the exponent of -1 to turn 3 into 0.3. This way, the accuracy is
    preserve at the cost of more memory and computation

### step 2

Will explain these changes using the 'describe' tests and explaining the flow of
data:

- here we have a mock snapshot that we can expect from coinbase. The level 2
  feed will contain two tuples, one for bids and one for asks. Each tuple is of
  type Snapshot level which just contains a price and quantity of type string.
  There will be more information in the feed but that isn't relevant right now.
  - with this snapshot, it will create a new object with a bids key and an asks
    key by passing the existing tuples into the loadSide method.
  - what this method does is take in a SnapshotLevels tuple (so just an array
    with a price string and a quantity string, and return a Map of string and
    pricelevel.)
    - first, it'll create an empty map of type string, pricelevel. PriceLevel is
      the object version of SnapshotLevel and will make handling the data later
      on easier due to the named keys
    - next, a complicated for loop is set up. here, it will extract the tuple
      values price and quantity from snapshotlevels (the array of tuples that
      was passed in from the createorderbook function)
  - after this, it will pass the price value into the canonicalPrice method to
    make sure it is a nice clean price, clipping off any redundant formatting so
    no duplicates are passed in as keys.
  - the if block then checks the quantity value from the tuple that is the point
    of focus of the current loop. if it is 0 then the key is deleted from the
    map. This is because it would mean that the snapshot contained a price level
    with no actual quantity inside, not an api failure just not needed for our
    local map that will later be used to display bids and asks.
  - it also checks to see if there are any duplicate keys. If there are, then
    the latest key is what sets the entry. This is by design
    - The feed is constantly updating. If a certain price level has a quantity
      attached to it, then a later entry has the same price with a different
      quantity, we don't want to register these are different bids or asks. We
      want to update the existing price level with the new quantity.
  - if the quantity is NOT 0, then the price and quantity of the snapshot is
    converted into an object of type pricelevel.
- the array of tuples has now been converted to a map of key and {price,
  quanitity}. This is returned
- Now createorderbook has two maps: a bids map (of key, {price, quantity}) and
  an asks map of the same type.
- back to our first test, we go into our book object, into the bids object, then
  pull out the size property to ensure we have 12 entries. All non 0 entries
  will have been deleted by now. Then we check the '100' key to look for a
  quantity of the fixtures: ["100.00", "1.00000000"]. same with the asks object.
- our createOrderBook method will also wipe our map clean when a new snapshot is
  passed in. It is not saved (plans on updating this post-MVP)

selectTopLevels tests:

- Here, we pass in the orderbook that has been converted by createorderbook into
  the selectTopLevels method - the for of loop just pulls out the bids and asks
  objects within the book and passes them into the method that sorts the price
  level, selectSideLevels
  - first, we define an empty array that will store pricelevel objects.
  - here, each level (which is just a price and quantity object) is looped
    through. In the loop, we compare the current price against the price of the
    relevant index of the original array we defined at the start. if its a bid,
    then we scan the array until we find an entry where the price of the current
    level is greater than the price of the stored level in the 'selected' array.
    If so, then we set our index variable to this position. For the 'ask'
    version, it is the opposite - we set the index variable to the position
    where a value lower than the stored value is found.
    - if there was no entry for this, e.g,. comparison > 0 returned false, then
      index would be set to -1. If -1, then we push this current level into the
      array at the top of the method, as long as we have no surpassed the limit
      for the list of entries (10 in this case)
    - if we DO find a match, then we splice the found entry from the unsorted
      level into the sorted one, and pop any values that exceed the visibile
      levels limit which is the lowest value
  - all of this to say, the selectsidelevels method sorts 10 pricelevel entries
    in order of high to low for bids, and low to high for asks and pops the
    rest, without changing the original map.

### step 3

- from the coinbase api, we get 'snapshots' which contains the data we need to
  create our orderbooks. When a new snapshot comes in, createOrderBook can
  create a fresh book to ensure no stale data.
- however, it also provides 'updates' through the websocket connection. In these
  smaller packets of data, it provides us with side, price and quantity data.
- In this step, we process these updates with a new method, applyChanges. This
  method will take the original book and pass in the changes too. The original
  book will get mutated by slotting in new prices as new entries in the map and
  updating existing prices with the new quantities from the update.
- These new prices are processed synchronously to ensure the latest values win
- To prevent this method from repeating too much logic from loadSide, we have
  abstracted the logic that removes 0 quantity prices from the book map, updates
  old prices with new quantities, and slots in new prices. This new method is
  called applyLevel and is used in both loadSide (initial population of our bid
  and ask maps) and now applyChanges
- The fixtures file has a new entry to mimic what updates would look like from
  coinbase. We have gone with 3 levels. Level 1 includes a new price that does
  not exist in the original book. Level 2 ensures that prices that appear as
  different strings but have the same value still update the same key. Level 3
  ensures that 0 quantity prices are removed from the map.
- the top 10 quantities are therefore representative of the latest information,
  as it is the original book object that gets updated. From here it can be
  passed through our sorting method selectSideLevels to reorder the top 10 if
  need be.

### step 4

- new format.ts file to help us with certain operations we'll need when
  displaying long numbers / decimals
- first up we have formatDecimal, which takes in a value (string) and a number
  which represents the MINIMUM number of digits we want to format the value
- we pass the value string into parceDecimal (method from decimal.ts from
  step 1) which turns it into a Decimal type (big.js package helps with this)
  then we turn it into a string AGAIN with .toFixed() and split it at the .
  - once split, we assign the left side of the dot as const integer and the
    right side as const fraction (which defaults to "" if there is no value)
- Next, we use .replace and some regex to see where there are positions in the
  string that has 3 digits remaining to its right, then inserts a comma.
  - then, we add as many 0s as needed to the fraction portion to meet the
    requirement from the 'minimum decimals' argument. If the fraction portion
    already exceeds the minimum decimals then no padding is added.
- Finally, we return the final formatted decimal with the grouped integer
  (number with commas) followed by a decimal and then the fraction portion of
  the number.

- The new formatReceiptLabel method takes in a number of milliseconds since 1
  January 1970 UTC (or null) and returns a nicely formatted date.

bookview.ts:

- Essentially just a function that takes our order book, passes it through our
  already exisiting sorting function, then formats some of our values and
  returns an object with all the values our display might be interested in
- To break it down into more detail, the main function is createBookView, where
  we receive the order book object (unsorted) and a number that represents when
  we recieved the snapshot.
- the function passes the book object into our already existing selectTopLevels
  function (which just sorts the data - bids and asks separately)
- then creates an array that stores the top bids and the top asks.
- column precision returns a number to say "at this current level, this is how
  many decimal places the MOST precise value has". With this level of precision,
  we pass this number into formatDecimal which will then pad all the numbers
  with as many 0s as needed to match the number of decimal places of the most
  precise value.
  - ~~TODO~~: need to decide in the future if I still want this functionality.
    Right now, it exists to support any prices or quantities that come in
    through the websocket with higher precision than expected. However, in the
    future, for the sake of a consistent ui that isn't constantly flickering, I
    may get rid of the column precision method and just pad all prices and
    quantities to a certain number of decimal places, and truncate / round after
    this point. e.g., 4 d.p for prices and 8 d.p for quantity. The current
    functionality supports quantities that are passed in with 10 d.p, then will
    pad every other number in the column with enough 0s to match its digits.
    - Resolved: after hooking up with live data - this padding functionality
      isn't really an issue. Data that comes in is very consistent with decimal
      places.
- the toRow function then creates rows of objects that represent a singular
  price level (bids and asks seperately), including a unique id, price, quantity
  and labels for these variables too
- uses object.freeze to make sure none of the variables can be mutated once it
  is set to a row
  - object.freeze is used quite a few times here. Upon some further discovery,
    this method is conceptually similar to typescript's 'readonly' tag, but
    object.freeze exists on a javascript runtime level.
  - prevents shallow mutation of an object. This is why its called so many
    times, to freeze the respective variables that we don't want to be changed
- best bids and asks are set by drawing out the first value in each respective
  array (select side level will organise 'best' price from index 0 onwards,
  regardless of bid or ask)
- entire function then returns these variables, also freezing it and using
  placeholders where the values aren't available

UPDATE:

- After reviewing further, decided to remove the object freezing. I understand
  its defensive intent, it prevents any rows from being mutated, which we do not
  want. However, these rows will be constantly replaced as updates are streamed
  in from coinbase. Freezing them adds an extra layer of work and cognitive
  complexity that doesn't really protect against anything other than a strict
  warning to other devs to not mutate these rows. I will remove it for the sake
  of keeping this project lean, and review it if any issues regarding mutation
  during runtime occur.

### step 5

Essentially, the goal of this step was to review the shape of the data that
would be received from coinbase (using the docs) and create some validators that
would confirm that is actually what we received. This step is important because
all of our logic assumes that the data we recieved is already in this shape -
would be irresponsible to pass in data that hasn't been validated.

- my first step was reviewing the shape of the messages I would be receiving
  from coinbase. There are many but the ones relevant to this project are
  snapshots, l2update, heartbeat and subscriptions. Coinbase shows what the
  shape of each of these types will look like, so every validator function tests
  each layer of these shapes.
- the most fundamental ones are checks like nonempty strings and record checks
  (want it to be an object, not an array)
  - on the topic of arrays, the agent implemented 'Array.isArray()' quite often
    and I wondered why this was being used instead of typeof value === 'array'
    or something similar.
  - upon further research, there are some edge cases where instanceof array will
    return a false negative
  - it looks at the data types prototype, and if it cannot find array it will
    return false, however, there are edge cases where arrays can be constructed
    without the array prototype
  - Probably not relevant for this specific project but a non harmful and
    upgraded way to ensure our array checks are accurate
- We also check for quantities using regex and prices with the help of our
  big.js functions
- ultimately, each function checks to see if what is being passed in matches the
  documented datashapes from coinbase.
- The final function of this file takes in the raw json and methodically returns
  early or throws an error case by case, ending at a switch statement that
  returns the expected validation messages based on the type of data we're
  receiving

### step 6

- Very simple update. Mostly agent driven. Created a skeleton / first draft of
  the landing dashboard.
- Uses tailwind for styling, semantic headings and is responsive.
- also updated all references to usd to gbp

### step 7

The outline of the dashboard has been set. From top to bottom:

- section 1 will be the market header - this will contain the asset being viewed
  as well as connection status
  - connection status will be announced via screenreaders due to aria-live logic
    (polite so it won't interrupt anything being read out, and atomic so the
    entire label is read out)
  - Upgrade? -> dropdown here to look at more assets in the future
- section 2 will contain the 'data freshness' section. Here, users will be able
  to see if the data they're looking at is good / fresh, stale, or in a waiting
  state
  - Some clarification here: the waiting state will mean that we are expecting
    an initial orderbook to come through
  - the stale section means the data being looked at is outdated. Stale state
    may come about as a result of a failed update within a batch - our current
    logic throws out entire batches if any information is invalid. This would
    mean some correct data may be thrown out, so its important to label the data
    being displayed as stale
  - TODO: will investigate a lot of this logic later on with React Suspense in
    mind
- section 3 is the market overview section, this will simply show the best bid,
  best ask and spread from the data it is being fed
- section 4 is the actual order book. Here we can see bids and asks in separate
  tables, side by side.
  - upgrade? -> dropdown to decide how many levels are visible? currently at 10
  - some cool features here: the table itself has accessibility features like
    declaring the scope of table info.
  - The dimensions of the table are fixed. This means that even if the orderbook
    size falls short and there are less than 10 entries on either side, the
    table will not shrink or change size. Stable dimensions means less strain on
    the eyes and easier comparisons.
    - Currently not a fan of the layout. It looks nice enough but I would prefer
      it to be more functional, meaning the gap between the tables will be
      removed in the future. Will have the two tables sit closer together with
      an easier way to compare the bids vs the asks. Right now, the eye has to
      move quite far to make these comparisons. May also switch the order of the
      headers around to make it symmetrical, e.g., price quantity | quantity
      price. This is dependant on which header I think makes the best
      comparison. May even make a 'volume' header the focal point - I'll need to
      make a new derived value in my orderbook logic that calculates this.
    - TODO: Consider layout - highest volume in the available sorted data will
      be represented by a bar that takes the whole width of the table.
      Subsequent bids / asks will have shrinking bars proportional to their
      volume. This way, can see the distribution of bids and asks at a glance by
      seeing the shape of the data.
    - Also want to experiment with table lines. There aren't many now but will
      assess how clear it is to view the data vs how cluttered it would look
      with row and column separators
- section 5, the final section, will just show the most recent receipt label so
  we have a timestamp for when the application last received data

Extras:

- Added a dev view to test out what different fixtures would look like when
  passed in. Populated states, empty states, mixed states etc

Will need to consider how often I show updates, where I'd like to implement
suspense boundaries, what transition logic I'd like to introduce, tradeoffs
between pleasant ui and fast, functional data.

Tradeoffs made:

- cleaned up some clutter, e.g., removing units from table headers since they
  are mentioned in the paragraph tag above.
  - This could confuse screen readers who skip straight to the table so added a
    screen reader only span that clarifies the units for the headers
- First shot at this step had all the logic sitting inside App.tsx. I personally
  prefer keeping this file quite lean, so abstracted most of the logic out,
  utilising the atomic file structure that I'm used to
  - All thats left in App.tsx now is the state that needs to be passed down into
    the child components

### step 8

This step involves setting up the WebSocket controller and some tests using a
fake socket and some new fixtures

- the main new function here is createBookFeed. This is the function that
  handles setting up the WebSocket connection and handling the different types
  of events.
- at first it will create a bunch of empty variables that will get populated
  throughout the websocket process. Things like a null book object and a state
  object.
- early on in the function, we define an important function: dispose. What this
  function does is removes all the handlers and closes the connection. It is
  also idempotent so can be called multiple times (returns early if disposed
  boolean is true, and sets it to true after this check)
  - websockets come with a bunch of events, like open, close, message and error.
    Its through these events that information is streamed between the client and
    the server. For example, we start off with an open even and then send a
    message asking for the specific products we want. A message event is then
    sent back with the data we want.
  - this dispose function is particularly important since it closes the events
    -> essentially shutting down the streaming
  - All the functions are constantly listening out for events, which is why
    they're so defensive. For example, the connection might already be in the
    process of closing but while that is happening, it might sent out many
    objects of data. One particular property of a socket is called readyState
    - this will return numbers 0-4 which represent different levels of
      connection, from 'connecting' to 'open' to 'closing' to 'closed'
    - the dispose function will check to see it the number is 0 or 1 before
      calling the close method
- the fail function comes next and is responsible for updating the state object
  with an error message.
  - many other functions call fail, even the handler that closes the connection
    will call the fail method with a message that conveys the connection is
    closed
- Next, we attempt to set up the websocket inside a try catch block. If it fails
  then we pass the error message into the fail function which can be shaped to
  give the consumer the information they need. If it succeeds then it starts the
  process of establishing a connection to the server
- once the websocket is created, the open event is fired. Here, we check if
  disposed or opened is true, in either of these cases we do not want to do
  anything and can early return. However, if we have not done anything after
  opening and we're not in the process of disposing, we attempt a send.
  - Here, we send out a json object where we make the initial subscribe request.
    We update the state to synchronising while this is happend (and account for
    the failure case)
- The other event we listen out for is the message event. If we're disposing or
  haven't opened yet, we early return. Otherwise, we check to see if the data in
  the event message is a string. If not, we throw and error and if yes then we
  attempt to decode the data.
  - we do not want the message to be a subscriptions type, this doesn't provide
    any information we can make a book or update out of
  - If it is of type snapshot, we create an orderbook and update our view with
    this book and the timestamp of when we processed that we received a snapshot
  - if it is an update, we make sure we have a snapshot first (or else throw an
    error) then call the a method to slot in the updated data into a fresh book
    view.
  - if its a heartbeat type then we just track that we're ready and break out.
- only if we have a valid book object and our heartbeat is ready do we claim
  that we're live, otherwise it will set to synchronising (unless an error or
  failure)
- Finally, the last return returns a callback to dispose. This means a const can
  be assigned to this function and invoked whenever it needs to be disposed
  (which handles removing the handlers and closing the connection)

- The tests are comprehensive. They cover many edge cases and take advantage of
  new fixtures and a fake websocket. I have added a bunch of console logs that
  can be toggled with a boolean at the top of the file. When this is set to true
  we can see what the data flow of a websocket connection might look like
  between a consumer, the controller and the socket

### step 9

Very interesting step here. The aim was to implement retry logic, backoff logic
and even jittering. I learned a lot through different documents, including the
websocket protocol document and an aws document that explains how they handle
timeouts, retries and jitter:
https://www.rfc-editor.org/rfc/rfc6455.html#section-7.2.3
https://d1.awsstatic.com/builderslibrary/pdfs/timeouts-retries-and-backoff-with-jitter.pdf

I didn't quite understand why this was needed but the reasoning is highlighted
in section 7.2.3 in the web socket protocol all the way back in 2011.
Essentially, some errors can be transient, meaning some temporary failure among
the chain of communication from client to server. In these cases, a retry
usually fixes the error or failure.

However, sometimes the error can be more substantial - such that retrying would
just cause unnecessary load on the server and potentially even cause a denial of
service-like load. The solution to this is 'backoff', which just means that you
should retry, but just space out the retries so the server has some space to
breathe. The 2011 document also highlights that backoff retries should also be
delayed by increasingly longer intervals.

Lastly, we have jitter. To simplify, it boils down to adding some randomness to
the delay when making a retry attempt. The reason for this is that if every
client that was requesting data from coinbase suddenly received a failure then
continued to retry, then the services might become overloaded before it can
recover. Most of these clients will probably include some backoff logic, but if
everyone made the same retry attempt in 1s, then 5s, then 10s, then 30s, etc
then the service may have a little room to breathe but would still be getting
attacked in clusters.

This is why the jitter logic is a little overkill for this project, because the
likelihood that my non-jitter retries are perfectly inline with other clients is
pretty low. I'm going to leave it in anyway because I like the logic and is
ultimately a positive.

New code updates:

- Simple explanation: no more failure state, we just continue to retry if
  anything causes a failure. The retries will happen with longer delays each
  time (up to max), and will have some slight randomness to them.
  - this includes everything that causes a failure, such as an update that
    arrives before a snapshot like we mentioned in the previous step. The
    function will now close the socket and attempt a retry to establish a new
    connection

More detail:

- initial retry ceiling is 1s, which will scale up to the max retry length of
  30s. Will continue to retry at random intervals close to the max until
  application is stopped or manual user intervention (I would like to add this
  feature)
  - healthy session const is also 30s and refers to how long we need to
    establish a 'live' connection before we reset the backoff timer
  - Speaking of, we have removed the failed status and replaced it with
    reconnecting. This is because the app will continually try to reconnect
    unless stopped. (or user manually disconnecting)
- introduced a new 'isStale' variable that will update to true when the fail
  function is invoked. This will only be updated when the 'live' boolean is set
  to true (after reconnection is successful)
  - This is a separate boolean that tracks when data is unreliable when looked
    at
- A lot of the dispose logic that was responsible for setting the handlers to
  null and closing the socket has now been abstracted to a 'closeSocket'
  function.
- the dispose function now increments attemptId, which can act as an
  invalidation token, clears the timers and calls the closesocket function
- new 'connect' function that replaces the old try catch logic that would send
  out the first attempt to establish a connection.
  - this introduces an important 'isCurrent' function which checks to see if
    we're on a current attempt. attemptId is incremented every time we call
    dispose, fail and connect. If the id variable tracking attemptId is
    mismatched, it would only be because of of an increment caused by another
    function - acting as an invalidation token
- if the function has made it to this point then it will update the state to
  'connecting...'
- After this we'll attempt to establish the connection by creating the web
  socket object.
  - we track the socket object with a new variable called attemptSocket, which
    just points to the same object that socket points to when created while
    surviving and 'socket = undefined' calls that happen on disposal /
    closeSocket()
  - from here its basically the same logic as the previous step with the switch
    that checks for message type from coinbase
  - one new feature is the healthytimer. Live can be true as long as book is not
    null and a heartbeat has come through, however, it needs to have been true
    for 30 seconds before we reset the backoff timer. That means, as we're
    increasing the delay, if we get a temporary live status we don't just
    immediately snap back to our initial retry value of 1000 ms. If we fail 5s
    in, then the backoff timer will continue to grow from the latest delay, not
    start fresh.
  - One key thing to note here is how connecting again always creates a fresh
    book. We don't want to build on any stale data so we just clear it out and
    request a new snapshot from the websocket.

  - Loads more i learned in this step: refresher on callbacks, closures and a
    lot of the logic around the id, attemptid and setTimeout function but this
    is more vanilla javascript that is not project specific or interesting to
    note.

### step 10

Previously, handled controller -> socket interactions, listened for the
different events and messages that can come from the socket and handled edge
cases like failures, messages out of order (e.g., update before snapshot), etc.
In this step, we also handle controller -> browser interactions. One example is
how a browser might notice that it is disconnected from the network. This has
nothing to do with the socket so would not be picked up by current error
handling methods. We also listen out for the heartbeat channel and use that to
ensure the validity of our data.

- to start, we added browserLifecycle.ts. The purpose of this object is to set
  up some event handlers so we can start to listen out for events like
  'offline', 'online' and 'visible'.
  - it defines two functions as its keys, the first being isOnline. First, this
    method will see if a navigator object is defined. This is a global variable
    on the same level as 'window' and document'. If it doesn't exist then we
    don't let that return false, we just assume true to not break anything.
    However, if the object DOES exist, then we look at the onLine method inside
    it to return true or false based on its status.
  - The second function, subscribe, takes in 3 function references. No logic is
    decided here, it just gives us the option to say "I see an offline event,
    execute this function, whatever it is".
    - the 3 functions are online, offline and visibilitychange. The online
      method differs from our previous logic because this one comes from window,
      not navigator. 'Online' is a notification that comes from the browser to
      update us that the state of the browser has changed. navigator.onLine is
      something we can read to check the current status of online or not, so
      slightly different.
    - offline is another window event that notifies us when the browser notices
      that we're offline now.
    - visibilitychange is a document method, and sends us an update when certain
      visible changes occurs, like a tab switch, a window minimises, etc.
      - This is an interesting method. Some of the orderbooks I researched
        online before starting this project did not seem to stop pushing updates
        even when I switched tabs.
      - update: implemented this feature post mvp. Connection now suspends on
        tab switch or minimise using the visiblechange listener.
  - tradeoff: don't necessarily need the object. We could just have an
    'isOnline' function and a 'subscribeToLifecycle' function in the file.
    Housing them in one object perhaps adds a layer of complication but both the
    functions are related so it isn't too crazy to clump them togehter here.
  - second tradeoff: could keep our data very responsive by continuing
    computations even when the user is tabbed away from the page, so it's ready
    to view as soon as they're back or could limit the data we are processing by
    suspending our connection with the web socket if a 'hidden' event from the
    visibilitychange listener is triggered (maybe with a 5-10 s delay)

Now for the updates to the controller:

- to summarise, we now introduced some new timers to the controller to add an
  extra layer of validity to our labels for the data the user can see.
  - what this means is we're checking the heartbeat pings to be sure of our
    'live' status when we're displaying data and to update to stale if we miss
    heartbeats.
  - we're also listening out for browser events that would mean the data is
    stale, such as offline events.
- In more detail: we introduced 3 more consts, a connection timeout (10 s) a
  sync timeout (10 s) and a heartbeat timeout (5 s)
  - the connection timeout will start on a connection attempt. We use
    performance.now() + the 10 s grace from this const to track the time the
    connection was made, then set a deadline by adding 10 seconds.
    - side note: wondered why we didn't use Date.now() here but the reasoning is
      that Date.now() returns the number of milliseconds since the 1970 epoch.
      This is good for knowing when something happened, but it is weaker when it
      comes to figuring out elapsed time because it is subject to corrections or
      manual changes.
    - performance.now() is monotonic so wall-clock adjustments won't move it
      backwards, making it more suitable for computing elapsed time but less
      suitable for tracking when something happened.
  - A separate time variable is created using performance.now each time the
    'healthy' function is pinged, and if this exceeds the deadline then we pass
    in an error message to the fail() function to say whether the connection
    itself timed out, or if it was opened but the syncronisation failed
  - the sync timeout is very similar to the connection timeout, but it sets the
    deadline to 10 s after opening the socket, not 10s after invoking connect()
    (which is what the connection timeout is for)
  - Lastly, the heartbeat timeout is computed when we receive a heartbeat type
    message from coinbase + 5s, and if the time variable created when we ping
    healthy() is greater than this deadline, we report it to the authorities
    (the fail() method)

Some updates on the onmessage handler:

- removed the state updates that created / updated the book view inside the
  message.type switch. It used to listen for snapshot type messages, then use
  the message to create a book. We then passed in the book with the receipt time
  to create a book view. Similar process for the l2update.
- now, we moved this logic outside of the switch and let a higher scope mutate
  with any message type that made it this far (after filtering out heartbeats,
  these don't go in the state object). The state object for both snapshots and
  l2updates was doing the same thing: spreading state, creating a view with the
  message and a timestamp, and creating a receipt label.
- However, the new logic now also accounts for heartbeats. If we have a snapshot
  we start processing the bookview with the timestamps and receipts, but we
  don't actually display the data until we also have the first heartbeat come
  through.

New methods:

- healthy(), watch(), unsubscribe()
- healthy has been discussed somewhat already: it essentially checks if we've
  passed any of the deadlines with all the consts mentioned above.
- the watch function tracks how long we have left until the earliest deadline.
  It bases this length of time on our deadline variables that are derived from
  time variables and the constants at the top of the file. Its job is to call
  healthy at defined intervals. If healthy() returns true, we schedule in
  another appointment with healthy at the next earliest deadline. If it isn't
  then the failure case in the healthy method will trigger a fail and handle
  closing the socket.
- the unsubscribe function is set to what the subscribe function (inside
  browserLifecycle object) returns. Just declaring the variable name though sets
  off the subscribe listeners and activates all the handlers.
  - on an offline event from the browser, the offline() function will clear the
    retryTimer, trigger the fail method (throught the intermediary 'interrupt'
    method) and update the state object
    - the reason we have interrupt is because fail is nested inside the connect
      function. Cannot invoke it directly from the scope that offline() exists
      in
  - an online event from the browser will checkHealth() if the function exists.
    If not or if it fails, we set 'online' boolean to true and attempt to
    connect
    - similarly to the interrupt function, checkHealth exists because we cannot
      invoke healthy() from the scope that this online method exists.
  - Finally, if a visible event is triggered, we just check the health of the
    page. Will likely update this in the future to disconnect from the websocket
    after 5 seconds of a hidden event
- if we're not online, we update the state to reconnecting

TODO:

- review if we need 'receivedAt' that lives inside the BookFeedState? Everytime
  it is being updated, the time being computed is also being passed into
  createBookView({bookSnapshot, time}), so we're passing computed time into two
  separate places. In the bookview it makes sense since we produce a receipt
  label but the receivedAt key in the book feed state isn't being used anywhere.

### step 11

In this step, we introduce a publication throttle to slightly delay how often
the high volume of incoming data is displayed. Snapshots and updates still
update our internal book live, but instead of publishing them to book view
immediately now, we delay an incoming change for 100 ms and clump together any
other updates that come through in this window. Ultimately, we're keeping a
consisten internal book in real time but are batching updated together and
publishing them at 100 ms intervals.

- when we receive a snapshot or an update, we set a boolean 'dirty' to true.
  When this is true, we can call our publishBook function and call
  createBookView.
- The first time we go live (live boolean = non null book and heartbeat ready)
  AND when our status has not been updated to 'live' yet, then we don't throttle
  publication, we just update the book view immediately
- once our status HAS been updated, then every time we get a snapshot or update
  websocket message, we trigger the publication timer and push all the updates
  that accumulate in this window
- this will throttle how often we're updating book TODO: once view is setup,
  remove this feature, measure using react profiling tools, then measure again
  when reimplementing. I would like to see how this feature affects performance.

### step 12

In this step, we wire up the controller to the dashboard view. Shuffled some
things around by extracting a Dashboard.tsx but ultimately, we can now view the
actual order book we have created.

- pulled out dashboard logic from app. As a reminder, this has a few sections
  like the market header, data freshness, overview and the actual order book
- The meat of this change comes from the new useOrderBook hook. Here, we setup a
  callback to the createBookFeed function inside a useEffect with an empty
  dependency array. On the effects setup, the createBookFeed function is called
  and the controller is set up.
  - this creates the state object which is handled by the useState hook inside
    useOrderBook.ts, and is reponsible for all the data that is pulled out of
    the state object to feed to the components, as well as updating it.
- On desync, we call what was returned by the createBookFeed function, the
  dispose function - closing the websocket connection.

#### 12a

- There was no way to interact with the browser to stop the streaming. Even
  stopping the vite server did not stop the websocket data streaming in and
  updating the dashboard. This is because the vite server only helps code
  changes reach the browser - once the coinbase connection was set up and the
  browser could perform all the computations needed, it didn't need any input
  from the vite server. Only a refresh would stop the data streaming.
- Decided to add a button that toggles the useOrderBook hook. This way, users
  can start and stop the order book. In the useEffect, the body sets up the
  controller and the return function calls the dispose() method.
- Added a new status 'Stopped' to show that the connection was intentionally
  stopped. This way, could tighten up the type of the useOrderBook hook. Instead
  of it returning a wild, untyped object we just added 'stopped' to the allowed
  list of statuses and made the return type have a shape to follow.

- Also added some testing dependencies. Currently been getting by with plain old
  vitest but we need to bring in some bigger guns for testing react components
  and simulating the dom

#### 12b

- used the visibilitychange listener to look out for 'hidden' events
  - in the browser lifecycle function, we listen out for the visiblechange
    event.
  - when we catch one, we check the document object and pull out the
    visibilityState property
  - if its 'visible' then we call the visible function
    - its in bookfeed where we actually define what the visible function does.
      Essentially, if the application is already visible, we just check health
      and return. If visible was false, then we make it true and reattempt a
      connection.
  - if visibilityState is 'hidden' then we call stopAttempt(), which clears all
    the timers and closes the socket

#### 12c

These small steps weren't part of the original plan but were just some small
quality of life updates I've been making while using / reviewing the application

- here, we displayed the error messages that were being so meticulously
  calculcated in the controller, under the connection label. In the
  implementation of the app, the error messages actually being shown were super
  generic. I pulled out the error messages that the fail method was being fed,
  and the app now renders these messages.

#### step 13

This step was added to test the aspects of the application that unit testing
alone would not cover

- Units tests zoom in on the code and ensures that functions and the logic at
  the lowest level of the app can handle its expected use case as well as edge
  cases
- integration testing is the same concept but zoomed out - it ensures the logic
  of the application works as intended from the function level all the way to
  what is being rendered.
  - it of course doesn't use live data so doesn't test absolutely everything,
    but the fake sockets and fixtures ensure that the functions we use have the
    expected rendered visual.
  - There are also other aspects of an integration tests like asserting
    accesibility

### step 14

This was initially planned to be a full testing plan, running the app for 15
minutes and measuring observations, accessibility, etc. However, I now have some
post-MVP goals in my plan so will implement those first before coming back to
the full test.

TODO: maybe add a slider that allows users to decide how often publishes are
made - how often their screen updates? TODO: Add realtime heartbeat ui that
increases in size with every heartbeat messages that comes through from the
websocket?

#### 14a

Had a cool idea to render an actual heartbeat on the page that represents the
heartbeat messages coming from the exchange.

- copied 'filled heart' svg jsx from https://heroicons.com/solid
- Added 'heartbeatCount' property to the state object. This is a number that
  increments every time a message of type heartbeat comes through from coinbase
- css class was needed for custom animations - we take the element and transform
  it by increasing its size by 50% or x1.5 multiplier. Then scale it back down
  to normal size, 1x. When this custom css class is called through tailwind,
  then the animation will ease in and out, lasting 0.3 seconds.
  - Also cater to 'preferreducedmotion', a setting on browsers that means the
    user does not want to see excessive motion on the screen (accessibility
    feature)
  - The way it actually works in the component its being rendered in is we are
    checking if heartbeatCount > 0. If true, then it calls the tailwind class
    and calls the animation. The clever part is that as each heartbeat comes in,
    this property in the controllers state object continues to increment, and
    updates the key in the svg. It does the check again, is it greater than 0?
    Then calls the tailwind class.

  Might make some updates to how it looks. Its a little plain right now and
  awkwardly aligned.

#### 14b

- the updating key logic was cool but not very readable. I have replaced this
  logic with the web api "animate" which handles the transformation and the
  timing.
  - now, instead of a key that updates -> causing the entire svg dom to get
    replaced and invoke the tailwind class - we have a ref pointing to the svg
    and passed in heartbeatCount to the dependency array of a useEffect that
    calls the animation api. This way, we have the same svg dom but the
    animation is handled through the useEffect
- Also decided to put the connection label and the heartbeat into a little
  diagnostics panel - looks neater and users have more context on why there is a
  beating heart on their dashboard.

#### 14c

- Wasn't happy with how the diagnostics panel was sitting higher than the
  header. This was because the orderbook toggle was sitting on its own in the
  dashboard file, so I moved it into the market header component to reduce the
  wasted space.

#### 14d

This is a common pitfall I am prone to suffering from - where I have certain
ideas for features and go down a rabithole of polishing them instead of
progressing the wider project. I believe this itself is a skill to hone, its
useful at the right dose but for longer term projects can derail overall
progress.

I updated the diagnostics panel one more time - instead of a heart emoji growing
and shrinking, the heartbeats will show up in a pulse monitor style (humans
already figured out the best UI for displaying a heartbeat - the function here
will be very similar to what we see at hospitals)

The reason I added this feature was because I opened the project on a weekend
and very few orders were coming in. The connection was showing live but the data
was not updating as fast as it would on the weekday. Everything was working fine
but it felt too static and wasn't sure if there was an error causing the
'connection: live' status to linger.

From a backend perspective, this problem is already solved. The heartbeat
message that comes from the websocket is already ingested to compute how long a
connection should be displayed as live for - after 5 seconds of no heartbeat the
controller calls the fail method. This extra UI just helps show that the
connection is healthy, even if the page is static.

TODO BUG: if I hit stop order book then switch tabs, then switch back onto the
dashboard, the connection suspends for a brief moment then goes back to live
streaming

- My prediction: hitting stop order book calls the dispose function and begins
  the process of closing the websocket. Switching tabs trigger the 'hidden'
  event which again closes the socket (shouldn't be a problem here - close is
  idempotent) but then switching BACK onto the tab again is calling the
  'visible' event. I suspect this overrides the close function. will experiment

- To add this feature, I went down a slight rabbithole on web animations -
  specifically on the timing:
  - there are a handful of methods like linear, different types of easing, cubic
    bezier and step.
  - Everything but the step functions can be described using the cubic bezier
    function.
    - What this does is maps out the time of the animation and the progress of
      the animation (e.g., 500ms transform and a 200 px horizontal movement) and
      then describes the speed in which the animation takes place
    - progress could be a bunch of things, linear movement, opacity, growth,
      etc. This is the y axis of the cubic bezier. The x axis is just time. A
      straight line from 0,0 to 1,1 describes a smooth animation, no speeding up
      or slowing down just make the progress of the animation at a constant
      rate. However, the cubic bezier allows the definition of two 'turning
      points' on the cubic polynomical that describes the animation speed, (x1,
      y1, x2, y2). Where these coordinates are placed can influence how sharply
      the curve bends. The function itself will not always go directly to these
      turning points - it will attmempt to create a smooth curve, but it will be
      influenced by these coordinates. That is why linear and ease-in / ease-out
      animations can be replicated using cubic bezier. E.g., (0, 0, 1, 1) - this
      first coordinate is the bottom left of our graph, which represents the
      start of the animation in time, and in progress. (1, 1) represents the end
      of the animation in time and progress. The x coordinates cannot be set
      outside the range 0-1 because it describes the animation timing. The y
      coordinates however, can be adjusted outside the range. E.g., extending a
      transformation beyond what the initial conditons set.
      - The name Bezier comes from a car designer from Renault who wanted to
        come up with a convention for designers to describe the specifics of a
        curve, one that is smooth and looks appealing.
  - In the end, I chose a simple linear animation timing for this feature to
    make the pulse animate nice and smoothly
- Next, I created a new svg which has two paths in it. the svg itself sets the
  viewbox - the canvas for the paths to draw in. also sets some boundaries with
  overflow-hidden, clipping anything that passes it.
  - the first path is a nice, plain horizontal line. grey-ish in colour. the
    second path paints the shape of a peak on a heartbeat monitor
  - For this second path, only 80% is defined as a visible dash along its whole
    width. Over the set animation time (currently 900ms) the front progressively
    draws the waveform and when it reaches 80% (set by strokeDashoffset: "0.8)
    then it begins to erase itself from the left. Eventually the whole thing
    leaves to the right.
- The useEffect and triggering of the animation has been left untouched since
  the feature was implemented - still triggers on heartbeatCount incrementing.
  It plays the animation out over 900ms, and coinbase says that heartbeats get
  sent out about every 1s. If for some reason a heartbeat comes in mid
  animation, it will cancel the old one and start a fresh animation.

### step 15

- each time createBookView is called, all the current bids and asks that have
  been decoded from coinbase get passed in. In this function, there is now a new
  feature that calculates the maximum quantity per snapshot. This includes both
  bids and asks so there is only 1 max quantity value.
  - It does this by taking the levels array (which spreads the top 10 bids and
    top 10 asks) and goes through each element, comparing it against the current
    "maximum" value. Initial value is 0, so as the reducer loops through the
    array, it checks if the current value is greater than the current maximum
    using big.js. If yes, it becomes the new maximum and sets out
    maximumQuantity value.
- Then, on a row by row basis, the max quantity is first checked to see if its
  0, if so then we don't want to divide by 0 so we just set proportion to 0
  - If it is not 0, then we use big.js to divide the quantity in the row by the
    maximum quantity in the top 10. After this value is calculated with the
    precision of big.js, it is passed into the javascript Number object. The
    proportion of the bar itself doesn't need to be super accurate so Number is
    sufficient here - we just want a visual representation of the quantity on
    the order book in relation to the rest of the snapshot.
- the tests check the edge cases

### step 16

In this step I added the bars that would represent the proportion of each
quantity per snapshot.

- In the orderbookside function that renders each row, there is now a map
  function that will add a bar (green for bids, red for asks) that takes up a
  width representative of the proportion that was derived in the earlier step
- I also flipped the columns for the asks table
  - the tables are now mirrored - the bids table has headers price, quantity and
    the asks table flips these with quantity, price. This should make it easier
    to compare the two tables, by making the eyes travel less distance between
    the quantity columns. The bars also originate from the center, going right
    to left for bids and left to right for asks.
- the bars themselves only take up the width of the quantity column and does not
  overflow into price.

This change introduced two maps into orderbookside which made me curious on the
performance. I ran react profiler on a cold start of the dashboard, and most
components rendered in under 2 ms with a clear 'heaviest' component being
orderbookside. This is the one responsible for rendering the rows. In the
profiler, each table rendered as its own component (the order book function
passes the bids object and the asks object into the same orderbookside function
to compute the rows). The time taken ranged from about 5ms to 11ms. I then
stashed all the changes and ran the profiler again without the quantity bars.
The orderbookside component was still the heaviest thing being processed but
much much faster - about 1-4 ms to render.

The quantity bars introduces a significant render cost to the dashboard.
However, it is still under 16 ms, which is the length of time of 1 frame on a 60
Hz screen so the rendering is still within an acceptable budget. One drawback is
that on 120 Hz screens, one frame is about 8ms so this introduction would cause
the compute of the table rows to likely take longer than the screen is updating.

One potential solution I can think of to reduce the complexity of the file is to
have separate bid and ask functions. It made sense to use the same function when
there wasn't much difference between the two but now with the mirroring, I
believe these is enough difference between the two to have its own functions
(wouldn't need the map anymore).

I am unsure on whether the map itself is slowing down the rendering, or simply
painting in the bars but I will do some further experimenting to find out.

#### 16a

- separated out the rendered row computation for bids and asks
  - There was a lot of ternaries being used in orderbookside, some logic for
    bids and some for asks
  - Decided I would rather have two very similar looking functions but dedicated
    to the bid and ask table.
- Pre change, the profiler was showing render times of about 3-12 ms and post
  change it cut down to about 3-6 ms. This has been a slight improvement -
  although I have to include that these tests were run on live data so there was
  a lot of variance between experiments and even within the same experiment. To
  test this properly, would be better to use fixtures so the actual change
  itself can be isolated, measured and compared.
  - ultimately though, we're still well under 16 ms for these tests and that is
    including the overhead that the profiler itself adds. (Also excludes all the
    other things that happen between computation and paint - this would be a
    task for the performance tab)
- also made the tables more symmetrical.

### step 17

Initially planned on having an expand toggle on the table which opens up a
modal. Read an article on the difference between a modal and a dialog - a dialog
pops up on a page but does not block interaction with the rest of the page while
a modal requires attention from a user. The table expand feature was ultimately
discarded because it lacked all the correctness data that comes with the
dashboard, so I found myself slowly adding features into the expanded view which
was recreating the original dashboard (e.g., market freshness label and the
connection label). Instead, I decided to add a full screen button for the entire
dashboard. The browser header clashes with the real estate that could be used to
display the dashboard so having a full screen mode allows for a nice clean view.

- In marketheader, added a new toggle that activates and closes full screen
  mode.
- This toggle receives a ref that was created to point towards the main tag in
  the dashboard
- in fullscreentoggle, we continue to drill down the ref prop and pass it into a
  useEffect that registers the fullscreenchange event listener. If this event is
  detected, we update our state that tracks the status of full screen.
  - The reason we're doing this with an event listener is because the esc button
    can toggle this event.
  - If fullscreenelement is the same as our main tag ref then we return true.
    This check is added to keep react state in line with browser state (since
    our toggle can trigger a fullscreen event OR the keyboard esc)
- The next function in the file now just checks the ref is not null, checks
  again to see if the fullscreenelement from the document object is the same as
  our target ref
  - if so then the toggle calls the Element api to request a close full screen.
    If not then we requestFullScreen()
  - There is also some error catching here if the fullscreen web api fails for
    whatever reason. It is an unlikely failure but we are still handling a
    promise here

### step 18

Purpose of this step is to take in price levels from the book, find out which
boundary they are most suited to, then group them into buckets. E.g., a bid of
£60,000.05 with 0.1 quantity and £60,000.10 with 0.2 quantitiy will get clumped
into a bucket of £60,000 with 0.3 quantity.

What this does is it allows users to see the liquidity of the orderbook at a
larger scale. Currently, the dashboard shows the top 10 prices for bids and
asks. If a particularly large trade would swallow up all the quantity shown at
the top 10 levels, it would be difficult to visualise the possible slippage.
Those making particularly large trades may want to see the market at a larger
scope to get a rough idea of how much liquidity is available at different price
points - in this use case, the precision of the prices is less useful.

- one of the exported functions here is groupLevels
  - this will take in a book object along with an interval and pass that into
    groupSideLevels.
  - will return bid and ask buckets based on the interval, fully sorted in order
    of best prices and to the length of the visible buckets const.
- also have a small helper function in this change to help ensure we are
  receiving valid intervals, e.g., set to "1" for now to only allow integers
  - if "1.5" was added then this would be rejected
  - It does this by dividing the interval by the increment constant - if there
    is any remainder (help from big.js) then an error will be thrown
  - todo: will probably remove this function once I implement a drop down to set
    the intervals on the dashboard. The increments I'm thinking now are £1, £10
    and £100. This could change in the future so I left it open for now. The
    tradeoff will be how much granular control I hand over to the user. Too much
    control and an interface becomes less useful. Some decisions can be made
    from the application level to simplify the decision making process for a
    user. E.g., it is unlikely anyone would find it useful to group prices in
    increments of £37. I cannot foresee that sorting all the prices in buckets
    that are separated by an increment like this would be helpful.
- Now for the main function: groupSideLevels. What this does is takes in a bid
  object or ask object along with the interval string.
  - parse the interval and store this string as an actual value we can use for
    computations later
  - define an empty bucket object that'll store all the new groups. E.g.,
    buckets might be £60000, £60001 and £60002.
  - Next we loop through all the levels in the bid / ask object and populate the
    bucket. Each level contains a price and quantity property. We store each
    price in a variable and also its remainder in comparsion to the interval.
  - the boundary variable looks at each price and decides where this price
    should exist if it were to be put into a bucket.
  - if its already a price that exists at the interval increment then we use
    this value as the key for when it is stored in the bucket
  - if we're dealing with the asks object, then we look at the price, subtract
    the remainder, then add the step value.
    - e.g., if we had £60,000.05 and the increment was £1, then the remainder
      would be £0.05. Price minus remainder would give us £60,000, then we add
      the step to give us £60,001. This means in the asks side of things, we
      round up so our data does not show us prices that are lower than what the
      trader wants.
    - If it is a bid at £60,000.05, then we simply subtract the remainder and
      get a boundary of £60,000. This way, any offers made on the asset won't
      show higher than what the trader wants to pay for the asset.
    - This loss of precision is acceptable for the use case of price grouping -
      less granularity to view larger pools of liquidity. However, its
      correctness is important. We do not want to clump prices into buckets that
      convey prices higher than what people are willing to pay, or conveying
      prices lower than what people are willing to sell for.
  - Once the boundary is defined, these are used as the keys for the entry in
    the bucket. If no existing key matches this boundary, it becomes the first
    entry. If any subsequent price comes in that matches the same boundary, then
    its quantity is summed.
    - This way, we get a bigger picture view of the demands that surrounds a
      price
    - Additionally, the benefit of using a map here is that lookup and
      replacement are typically O(1) in complexity. Using a map here might take
      up a bit more storage but is faster than something like an array. To
      update a boundary in an array, would need to loop through it each time a
      new price comes in and we want to sum its quantity into an appropriate
      bucket. Another drawback is that the map only preserves insertion order,
      it does not sort the data so we need a separate array for that
- Once the bucket is populated with all the prices from the book object all
  placed into their correct groups - we then sort the bucket
  - this is done by spreading the maps values into an array, then calling the
    .sort method on it.
    - the sort method takes a comparator argument, should this entry come before
      or after another element?
    - for bids, we want the highest prices first, so we sort our array highest
      to lowest.
    - the compareDecimals function will return 1 if the right.price is greater
      than the left.price, and the sorting algorithm will order prices from
      highest to lowest
    - the opposite happens for asks, it gets sorted lowest to highest.
    - The specific details of which algorithm is used for sorting is hidden
      under the javascript engine, but Chrome and Node docs point toward using
      the V8 engine - which uses timsort
    - This identifies already sorted sections, sorts small sections where needed
      and merges them together O(nlogn) complexity
    - I would like to run some experiments here when I run the profiling tests
      and see if I can improve performance here
    - The entire book is being sorted and then in groupLevels we slice the top
      10 buckets. Might be doing much more work than we need - a heap might be a
      better way about this use case but will need to test

todo: for specifically the grouping feature - profile how long the big.js
functions take and compare what it would be with pure numbers. Note down loss of
accuracy too (although this is less important for the grouping feature)

Overall, try to categorize exactly what sections eat up time - e.g., putting the
prices into buckets, sorting the buckets, the big.js functions, etc. Use react
profiler, performance tabs, console logs and whatever other tool needed to
measure these.

### step 19

The purpose of this step is to wire up some of the view derivation with the view
logic. Main bulk of the changes in this commit was in bookView.ts, where the
book object that is usually passed into selectSideLevels now checks to see if
grouping is enabled. If so then we pass the book object into groupLevels where
the magic happens.

Few other small changes like changing the headers in the table itself when
grouping is turned on.

- groupingInterval added as one of the view option for orderbook props
- if it is defined, then we pass book and the groupingInterval (will come from a
  drop down later on) into the groupLevels function from last commit (returns
  top 10 buckets)
- new 'headlinePrecision' which checks if grouping is on, then spreads the top
  bids and top asks into one array, then maps through each price and checks its
  precision. The function returns how many decimal places the most precise price
  shows but falls back to 2 as a minimum
  - todo: check data from coinbase and see what precision they give their data
    with. Does it vary? if so, this method may still be useful. If not, then it
    is likely the data is cleaned before it is sent out and would be worth
    considering if the extra complexity in this app is worth the tradeoff of
    being defensive. (Or could just pick number of decimal places statically)
  - Also, best bids and asks are using the displayed array to derive the top
    prices. This seems like extra work. Will look into moving this derivation
    earlier in the process where best bid, ask and the spread are calculated
    before having to know if grouping is true or not (same for both scenarios
    anyway)

#### 19a

- moved best bid, best ask and spread to be calculated as soon as we have the
  top 10 levels
  - doesn't make any difference to the speed / work that was being done for
    non-grouping, but does reduce the work needed to be done when grouping is
    true

#### 19b

- simplified groupLevels.ts. Removed group_increment and parse_interval. It was
  overly defensive and not needed. The function it served was making sure that
  later intervals passed in was cleanly divisible by the increment.
- Now, interval is passed directly into groupsidelevels and parsed there (with
  big.js) so that it can be used for other calculations. No more rigamarole
  through parseIntervals.

- Also updated some copy in the orderbook tables and updated the tests

### step 20

#### 20a

The purpose of this step was to restructure the architecure of the app. This
makes the next step much easier to implement from a data flow perspective.

For now, the main simplification happening in this commit is that the controller
now only provides the latest published book to the App layer. Before, it used to
provide a calculated view BASED on the book and the view computations were
happening on every update.

Now, the controller only updates the view when the publishBook function runs but
maintains the correctness of the book inside the workingBook object. The App
layer recieves the publishedBook and passes it into Dashboard.tsx where THERE it
calculates the view.

[Feed-to-view data flow diagram](journal-figures.md#feed-to-view-data-flow)

- main changes happening inside bookfeed.ts
  - bookfeedstate now tracks the book itself, not a calculated view
    - the view calculations is what invokes all the sorting logic
  - few variable renames to make intention super clear
    - book that gets mutates within the controller is now called workingBook
    - now regular 'book' refers to the object inside the publishbook function
      that copies the bids and asks from the workingbook and publishes them to
      the state object
    - The purpose of this copying is to ensure that the book itself doesn't get
      mutated after publishing
      - book and workingbook could very easily work together to bypass the
        purpose of our caching - even with the correct typing
      - this is because we derive the published book from the workingBook, so if
        it was passed to the state object directly, then even though it is
        readonly, it could update as a result of workingBook getting updated.
      - this would bypass the useMemo hooks dependency array because the 'book'
        reference would remain stable, a shallow Object.is check would not
        notice any changes but deep within the object itself it may be getting
        mutated.
      - To avoid this, we copy the workingBook into fresh Maps to create a
        snapshot in time when we pass the published book into the state object
- now, in app.tsx we receive the published book object (comes from the state
  object in the controller and travels through the useOrderBook hook)
  - we pass this book object into dashboard
  - dashboard passes the book object into the createBookView function. Before
    this change, view was calculated inside the controller itself (in the
    publishBook function)
  - the view is calculated inside a useMemo hook which allows the result of its
    calculation to be cached even when dashboard rerenders. It runs the
    calculation again when book, receivedAt or groupingInterval updates (fails
    the Object.is check from React)
  - View is then passed into orderbook as usual where the tables are generated
- this change does not inherently improve performance. At first glance it may
  seem like the useMemo hook is optimising the view calculations but this was
  already considered before the change, since the view was getting calculated
  only inside the publishBook function which was delayed by the 500 ms
  publication const.
  - Instead, the actual benefit to this change will come in the next step when
    user input will dictate what the view needs to calculat.
  - If we added grouping changes without this update, the controller would need
    to be made aware of the grouping interval updates in order to calculate the
    view
  - this could become very messy and is not easily followable or maintable. In
    this new architecture, the controller is only responsible for feeding the
    application information about a correct book every relevant interval. Then,
    the dashboard itself can handle the view calculations and take grouping
    intervals into consideration too

#### 20b

Quick and small update more closely to the previous architectural updates and
not related to the upcoming grouping control changes

- In the first useEffect, we used to simply track the state coming from the
  controller using a local React state in the useOrderBook file and pass on
  state changes from the controller to the app
- now, if an incoming state object does not contain a published book object, we
  pass on the previous book object while forwarding the rest of the properties
  of the state
- Ultimately, this keeps the last published book visible during start stop
  cycles and reconnects

#### 20c

Finally added the grouping feature to the UI. With all the setup in the commits
leading up to this one, the displayed portion of the feature was relatively easy
to just slot in.

- Added new GroupingControl - just a select dropdown that allows users to select
  one of the grouping intervals (currently null, 10, 100 or 1000)
- the value the user selects is passed up the component tree via the setter prop
  that is passed down from the dashboard level
- dashboard keeps track of groupingInterval since it is responsible for
  generating the view. passes down the setter to orderbook, and orderbook passes
  it down to groupingcontrol

#### 20d

- orderbook was conditionally rendering the grouping controls based on if the
  setter was defined
- this was a relic from my first attempt at implementing price grouping by
  wiring the grouping interval through the controller and calculating the view
  there (didn't like this implementation so scrapped it)
  - initial version didn't allow grouping until the data started streaming in. I
    didn't like this feature either so scrapped it and now selecting the
    grouping is decoupled from the controller
- grouping control now always renders

### step 21

The purpose of this step was to run some experiments, measure how long different
aspects of the app take and ultimately make a decision about how to progress
from this stage. While developing the app I noted down a few places that could
be more efficient, e.g., sorting the buckets using a top-k insertion sort
instead of what I'm doing now (spreading bucket into an array and then sorting
it using javascripts .sort()).

Also, using big.js for every single step involved in price grouping. These are
places in the app I wanted to go back to and measure how long it takes, then
assess if the tradeoff is worth it (e.g., code complexity vs speed, or more
accuracy in big.js decimals vs faster processing with javascript Number)

I set up the test using mock batches of 1000 prices for bids and asks, then
shuffled them around. I passed this data into existing functions where relevant,
and created sibling functions that produce similar outcomes but with a different
plumbing to test out my hypothesis (e.g., a price grouping function that uses
the top-k insertion sort instead of sorting all the buckets). The updates happen
20 times per second and the updates also contained 1000 prices. Based on the
real data I observed from the actual Coinbase websocket (small sample size of
observations), the test had slightly more volume.

The real data had about 1000 prices in each bid and ask array in the initial
snapshot, then about 10-20 prices in each update. However, to really test the
application I also added an option to mock 10,000 prices per side in the initial
snapshot and 10,000 prices (combined) in each subsequent update too. This
highlighted the difference between certain algorithms and methods but I would
like to note here that it is unlikely the application would be dealing with this
kind of traffic in real time.

How it works:

- Loads of helper functions, will explain their purpose instead of a line by
  line breakdown like I do with 'production' code (not actually pushed anywhere
  yet)
- syntheticSnapshot will take in a depth value from the dropdown and create two
  arrays with a size equal to the depth. The array is then populated with
  prices, then ordered using a fixed seeded shuffle.
- syntheticChanges is the mock function that returns what an update might look
  like from coinbase.Tt takes in a depth and update number to make sure depth is
  maintained while updating. This is the function that is passed into the
  existing applyChanges function to mutate our book
- sortTopLevels is a test-only function - not implemented in the actual code.
  What it does is takes our bid and ask maps, splits it into arrays then sorts
  the entire thing using javascripts built in sort. Code wise this is much
  simpler than what actually happens in the code but I wanted to measure the
  differences
  - in the actual code we maintain an array of the 10 best prices while
    comparing every new price in the bid or ask arrays against this top 10
    array. Better prices are slotted in. This is slightly more complex than just
    sorting every price and slicing the top 10 but is more efficient in theory,
    since we're only actively sorting the top 10 and don't really care about the
    prices outside of the array.
- the new summarize function just takes in our samples, sorts them and then
  returns the median, p95 and max values

- runSynthetic is the main meat of this commit / test. It is responsible for
  running the experiment and measuring how long each part that we're interested
  in takes
  - when starting the test, it will create the mock book object and run the
    initial tests like the deocding of data, updates, copying, view calculation
    and rendering
  - first, 5 publication windows are processed but then discarded as a warm up
  - then 30 measured windows using performance.now() contain 300 incoming
    updates and 30 publications
  - The update cadence aims for 50 ms intervals and publications are set to
    happen every 10 updates, so about 500 ms.
  - after it mocks what a real run might look like, it then runs the
    alternatives I am interested in.
  - some of these exist in a different file: bucketExperiment.ts, but
    essentially its just the experiments I mentioned in the introducing
    paragraphs - full sorting vs bounded top 10 insertion, big.js vs Number.
- finally, it returns an array of all of the relevant information. It takes
  around 18 seconds for the paced workload then about another 15 seconds for the
  algorithm comparisons

[Performance comparison runs](journal-figures.md#performance-comparison-runs)

### experiment breakdown

Ran a lot of different experiments with the results posted in a separate
markdown, linked about. Below are some of the conclusions that can be made about
the data, weaknesses of the tests, and next steps.

1. base run returned non-suprising results. At 1000 prices per side, 1000
   updates and no throttling, performance was very stable. Median work across 3
   runs was 25.6 ms so well below our budget.

- When increasing workload to 10,000 depth, then work increased to 79.6 ms so
  still easily handled by the app and not much difference
- At 10,000 depth and 10,000 updates, work increased to 190.6 which is now quite
  a substantial increase from baseline. Updates were still happening at 20 per
  second but the cost clearly starting getting expensive here. Note: this is an
  incredibly high work load and unlikely to happen in real life based on my
  tests with the data coming in from coinbase.
- At the same work as above but on a 4x cpu throttle, the app really struggled.
  Work was getting delayed by 7s at its worst which is far greater than the 500
  ms publication window. This is definitely a breaking point, and if I were to
  run this experiment again I would double the work until it failed the a test,
  (e.g., p95 greater than 550 ms) then use binary search to find the exact
  breaking point under each condition. So doubling work until failure, then
  halving the last range and subtracting it from the failure point. Continue
  going with this process until a capacity is found. However, for the purposes
  of progressing the application, noting this limit with low accuracy is enough.

2. alternatives returned some interesting results

- baseline conditions with Big.js used in the aggregation of prices into
  buckets, and sorting all the buckets in an array took about 25.6 ms of work.
  Off the bat, we can see that existing conditions is already blazing fast,
  especially in comparison to the 500 ms publication window.
- when switching to using javascript Number for our prices that get grouped into
  buckets, then work drops to about 21 ms. It did drop on average but again, in
  the grand scheme of things, quite insignificant.
- big.js with a bounded top ten approach took about 25.7, almost
  indistinguishable from the baseline test - the sort method barely made a
  difference. Even when increasing the stress of the appliation, this change in
  algorithm only improved median speed by about 15 ms when the cpu was throttled
  with a higher load.
- Most interesting result from this experiment was stressing the application and
  then comparing the big.js aggregating with the Number aggregating (both using
  current sort method). The big.js test took 610 ms under stress and the Number
  version took 532 ms. Quite a decent improvement but to achieve this we had to
  stress the application a silly amount (4x cpu throttle + 20000 snapshot +
  10000 updates)
  - The reason for this is because big.js is more accurate at the cost of
    storage. It takes each digit of a number, takes note of its exponent and
    places it into an array. Then applies operations in an exponent that is
    easier to work with, creates a results array, then returns reverts the
    answer into its appropriate exponent.
  - Every time a price is compared against a bucket boundary, the price was
    parsed into a big.js decimal, then divided against the group integer, then
    one more arithmatic step based on if it is an ask or a bid price. Lots of
    work there in comparison to using the native Number from javascript, which
    can perform these operations natively at the cost of some accuracy for
    certain numbers at extreme precisions.
- Overall, neither the sorting method nor the bucket aggregation method
  significantly improved enough to justify updating.
- side note: using Number did lose some accuracy in extreme cases, e.g., prices
  with a very high number of decimal places would sometimes fall into the wrong
  bucket, but this alone wouldn't be a big enough downside to not implement it
  if the performance upgrade was worth it.
  - this is because price grouping is an intentional loss of accuracy in the
    first place. Users choosing to activate this feature wants to see the market
    at larger volumes of liquidity. They want to be able to step back and see
    how much activity is happening further away from the best prices.

### step 22

- Updated theme to match the app I made last year. Also added a light mode which
  can be toggled from the new NavBar
- NavBar stores preference for theme in local storage so refreshes don't reset
  the preference.
- Found a cool website that let me tweak the colour of the quantity bars:
  https://www.colorhexa.com/

### step 23

I wanted to revisit the benchmarks recorded for the app. In my first attempt, a
lot of the experimentation was about algorithmic differences. This time round, I
wanted to set up a super easy to reproduce test, just one command that sets off
a headless browser and measures the time it takes between an update through to a
DOM commit. In the last test I only measured a much smaller slice of the entire
application. This did provide some interesting results, but this time around I
am curious to find the bottlenecks of the application.

This required a lot of tests, planning and changes. This particular step has
taken many days of development because I wanted to be specific about exactly
what is being measured in these tests, what constitutes 'failure' for a frontend
application, and what I would like my benchmarks to measure. With these
benchmarks, I can now apply the features I would like to experiment and see how
it affects performance.

For example, the performance tab highlights that the parsing on this app can be
a 'long task' when cpu is throttled by 4x. The first thing I would like to
revisit is the big.js parsing - where can it be skipped? How can we ensure
correctness without big.js? Can we speed this up in any way without sacrificing
accuracy?

New benchmarks:

- the time taken for each update to commit to the DOM, sorted in order. New
  script reports the 95th percentile of this ranking to represent how long an
  update takes
  - reminder: updates are stored in the working book and not immediately
    published. Therefore, some updates will look like it took considerably
    longer than others but that is only because of publication throttling.
- also includes the longest update to commit to see what blocked the main thread
  the most
- main thread task time - measures tasks in ms per second
- how long the initial snapshot took to process
- how long each update took to process (p95 + worst time)

Failure case:

- p95 update to commit > 650 ms
  - since the updates are ranked in speed and we're using the p95 value, it
    essentially means that if most of the updates happen blazingly fast but the
    slowest 5th percentile of updates took longer than 650 ms from update to dom
    commit.
  - this is because what is being measured here is:
    - update arriving
    - decoding, validating, updating book
    - waiting for publication (longest)
    - copying the book that is going to be committed
    - react scheduling and rendering the update
    - dashboard calling view calculation
    - react updating DOM
  - if all of this takes longer than 650 ms in the 5th percentile, then this is
    too long. Admittedly, the value is arbitrary and does not describe any
    explicit boundary about the application (e.g., the app doesn't completely
    crash and fail > 650 ms per update) but it a chosen constant to compare
    different runs with.
- worst update to commit > 1000 ms
- longest task > 100 ms

Default test:

- will start with 1,000 levels per side, and 10% of levels per side will be the
  changes per update, so 100 here. Along with a default stress test of 10,000
  levels to run after the baseline.
  - this can be tweaked by using the load flag
  - npm run perf -- --load 5000
  - this will use 5,000 levels per side and 500 changes per update
  - upper limit is 100,000
- Can also use a repeat flag to run the experiment 3 times
  - this takes much longer to run but can produce results that are less likely
    to be affected by issues in one-off runs
  - default is still just 1 run

The reason I chose these variables to measure is because the application does
not benefit from simply being faster by a few ms in certain operations on its
own. This is because the publication timer is set to 500 ms so the actual
computations that affect the end user are around this region. How long it takes
for the book to process a change and then commit this visually is much more
important, so this context must be included when deciding to make changes.

The previous tests I ran were interesting to assess algorithmic bottlenecks but
upon running those experiments I discovered that there were no significant
bottlenecks regarding HOW the information was sorted.

This time around, the benchmarks are set up to explain the state of the
application and produces a pass or fail which makes it much easier to reason
over.

For example, I ran the bench mark a few times to get some data about the current
state of the application. With the default settings, the test runs a baseline
version with 1000 levels per side and another run with 10,000, the report showed
that the application failed to meet the benchmark goals in the stress test. p95
and worst commit were just below the threshold but longest task took 102 ms. p95
update was just below 650 ms and worst update took 680 ms. I then lowered the
load to 9,000 levels per side and the report returned a pass. All measurements
came back within the threshold.

Weaknesses:

- These tests stop at DOM commits. It does not measure time taken for the
  browser to paint the changes.
- the failure threshold could be caused by a lot of things. 500 ms publication
  timer and a 650 ms failure threshold for updates -> commits means that updates
  that arrive early within the publication window will have around 150 ms to
  account for any timer delays, book copying, react rendering and DOM commits.
- load increases both snapshot size and number of changes per update. These
  invoke different methods and may contribute towards slowdowns at different
  rates based on load

The purpose of these tests are to compare different ideas I have later on - to
measure the difference in speed and capability of the app with different
features and architectures. It is not to get a 100% accurate timing of the app,
so this is a noted weakness.

### step 24

Wanted to take my new benchmarks for a spin. First, I ran the app and recorded
performance using devtools for a few seconds. In the bottom up tree, it said
that the parse method from big.js was the task that had the longest self time
(showed about 40 ms).

First, I ran a baseline test using my benchmarks - default load and 3 repeats. I
was only interested in the message handling for this experiment. For 1000 levels
per side, the median p95 was 0.3 ms and longest time was 0.4 ms. For the stress
version with 10000 levels per side, the median was 1.3 ms for p95 and 1.7 ms for
longest time.

What this means is the time it takes for an update message being decoded,
validated and applied to the working book was about 1-2 ms. This is a healthy
speed, since updates come in every 50 ms. Of course, there are other factors to
consider like the main thread being busy with other things, and in live data may
contain bursts that require more processing.

Next, I combed through the app to see if there was anywhere the parsing time
could be reduced. In coinbase.ts, there is a function called isPrice. In this
function, it passes a value into the isQuantity function first, then passes it
into compareDecimals along with "0". isQuantity checks if a value passed in is a
string and contains one or more digits. It also can have some optional traits
like a decimal point, and one or more digits after that point. This is how we
expect the quantities to come in from coinbase but this check also applies to
prices. The only difference is we don't want price to ever be 0 or negative.
Quantity only checks if a value is negative (would reject this) but definitely
accepts 0's - this is how coinbase indicates that a price level no longer
exists.

If the value for price passes the isQuantity check, it then moves onto the
compareDecimals function. This is where the inefficiency was. compareDecimals
passes in the price to parseDecimal and turns the string into a Big object (from
big.js), then it passes in the "0" value and compares the two. If price is less
than or equal to 0 then it is rejected from the isPrice function (returns
false).

This is quite an inefficient way to check if a string is positive AFTER it has
already gone through the isQuantity check.

In this refactor, the compareDecimal check is replaced with a simple regex check
to see if the string contains the digits 1-9 in it. The reason for this is
because if it was already an invalid number, it would have been rejected by the
isQuantity function. However, if it was just 0, it wouldn't be rejected. By
checking to see that it has at least one digit in the entire string between 1
and 9, we are proving that it is a positive number. "0.00000" would pass the
quantity check but because there are no digits 1-9, isPrice would reject this.
"0.01" DOES have a digit so it'll pass.

I ran the test again and the numbers improved: baseline test p95 median took 0.2
ms (compared to 0.3 ms). longest update took 0.6 ms (up from 0.4 ms). In the
stress test, p95 dropped to 1.2 ms (from 1.3 ms) and 1.6 ms for longest time
(down from 1.7 ms)

1. these are very small improvements but for something happening so many times
   per second, not having to invoke compareDecimals inside isPrice is a
   theoretical optimisation
2. the measured improvement was negligible and even contained a slowdown in one
   category - but this could include run to run variation.
3. in the grand scheme of the application, probably not a change that'll affect
   the user in any way but a fun exercise in using the new benchmarks to change,
   test and measure.
4. later discovered that the '40 ms' I saw on the bottom up tree in chrome
   describes the aggregate time the parse function was called over the recorded
   window, which was about 3 seconds. This makes the 40 ms number seem quite
   good in comparison to what I thought it meant initially.

### web worker experiment

I wanted to see how a web worker might affect performance of the app so I made a
new branch. First, I refactored the app to go back to producing a view inside
the controller itself. The reason for this is because web workers live in a
separate thread and cannot make dom updates themselves. To get around this, the
worker computes what it needs to, then sends messages over to the main thread
(kind of like a psuedo backend). The heaviest process in this app would be
maintaining the book and producing the views, but in the current state of the
app this lives in two separate places. The book is maintained by the controller
which publishes a snapshot around every 500 ms. The app then receives the
snapshot and computes a view based on it.

In order to implement a web worker, I moved the view calculation back into the
controller. This meant that if a user changed the grouping interval, it would
have to travel back into the controller so this interval could be used to
calculate the bucket boundaries and do all the sorting to compute that view.

The next step was to add the worker itself, however, there were a few problems.
A worker cannot access the document object from the browser. This means my
lifecycle listeners that looks out for different events, like someone switching
tabs, could no longer be handled purely from the controller. Now, the app
forwards the visibility events, on top of the grouping mentioned earlier and the
start /stop + connectivity that it already did.

I ran the benchmarks with the new web worker, set to default load and 3 repeats.
When comparing these results to my baseline test, the differences were
remarkably small. No single measurement varied by more than +- 10 ms.

What this tells me is that a web worker wasn't very suitable for this
application in order to improve performance in a meaningful way.

I was already suspicious of this, since my understanding of web workers was to
move expensive calculations to a different thread so that the main thread wasn't
blocked from doing something else. It doesn't magically improve performance or
double speed, its use case is quite specific. The expensive calculation box was
ticked, since being responsible for the socket, maintaining a correct book,
calculating the view are all pretty heavy tasks, but the main thread on this
application wasn't doing much else - so moving it to a web worker didn't improve
performance much.

Furthermore, it complicated the architecure and reversed the work I did a few
commits ago where I made an effort to simplify the data flow of the application
and made the responsibilities more clear. I separated view generation from book
maintenance.

One benefit from this change is that no memoisation needed to be used here,
which can add complexity and slight overhead (although probably negligible) to a
project.

However, I ultimately believe that this change added more complexity for no
measurable benefit other than a fun experiment into a feature I find
interesting. I won't be merging the branch into main and will be keeping the
current architecture with its clear responsibilities + memoisation.

### step 25

I'm still seeing a 'long task' on the performance tab which means something in
the thread is taking longer than 50 ms. This isn't too drastic considering my
500 ms publication throttle, but I would still like to optimise this application
where I can.

One place that has an inefficiency is in selectSideLevels. I already explained
this function in this journal (a while ago) but I'll briefly go over it again.

The function keeps an empty array on standby, then iterates through all the
values inside the Map that is passed to it from selectTopLevels -> from
createBookView. This basically just passes in a canonical price as a key, and an
object of price and quantity as a value.

The function loops through all the values in the map, then loops through each
level inside each value. This level contains a price and quantity string.

Next, it loops through the array I mentioned at the start, and if any current
price from the book object has a better price than the one being looked at from
the array, its index is used in the next block of if statements.

The way 'better' is decided is by comparing the current price and the price
inside the array. for bids, if the current price is higher than the stored
price, its better. For asks, if its lower than the stored price, then its
better.

If the array isn't full yet then this new price is pushed right in. If it is
full then the current price is spliced right into the index it was found to be
better than. If this made the array longer than the visible levels cap, the last
entry is popped out.

The problem with this method is it loops through the selected index from first
index to last, and if a price is worse than the last position, then it will
still get compared to every price in the array.

What I changed in this refactor is the current price is checked against the LAST
entry in the selected array. If it is already worse than this price, then we
break the for loop that compares the current price against all the entries in
selected, instead of looping through all of them.

This applies to a LOT of prices (most prices will not be better than the 10th
best price)

I ran the benchmarks for this refactor and it has shown quite a promising
improvement. With the stressed load and 3 repeats, the median p95 update and
longest update was 544 ms and 548 ms. As a reminder, my baseline before this had
the same measurements at 648 ms and 680 ms respectively.

todo: check parsing logic. Some of the same numbers are parsed multiple times
and parse is being flagged up on the performance tab.

### step 26

In select side levels, a book object is passed in and the values are looped
through. Every price level is checked against the selected array (top 10 levels
array). In this process, the level price is parsed, then the current price in
the selected array is parsed when they are passed into the compareDecimals
function. This means the same level price is parsed up to 10 times while it is
being compared against the existing array. Similarly, if the best 10 prices are
found immediately, they are all also parsed while making every comparison.

The fix in this commit was to cache some of the parses where sensible. I first
did this by creating a new function in decimal.ts where I compare two Big.js
objects, instead of taking in two strings and THEN parsing them. This allowed me
to pass in parsed prices.

Next, I parsed the level price on the outer loop. Now this is the one that is
compared with the prices in the array, instead of having to parse it every time
a comparison is made.

Lastly, I added a 'parsedPrice' array to keep track of the top 10 prices
alongside the selected array (reminder: this one keeps track of price LEVELS,
which are objects that house a price and its quantity - for this caching step,
only the price was relevant)

What this means for selectsidelevels now is that level price is parsed only once
when being compared against the best prices array. Similarly, all the prices in
the array only get parsed once too.

In the benchmarks, the median times did improve but marginally. All improvements
were around the < 1 ms range which isn't large enough to confidently conclude
that this change sped up the application.

The reason for this, I predict, is because the previous change was already
incredibly efficient in how often a price even gets compared. Since level prices
are compared to the best price array back to front, a lot of prices will just
look at the 10th worst price and not even bother checking the other 9 - saving
time and compute. Perhaps if we didn't implement THAT change then this one would
have had a more significant improvement.

### step 27

Decided to add a custom dropdown to the dashboard. Wasn't happy with how the
native html select looks, especially after the themeing updates. First tried
importing one from shadcn but wasn't fully happy with how it looks. I thought if
I was messing around with the setup to make it look exactly how I wanted then I
might as well do it from scratch and eliminate the need to introduce another
dependency.

- therefore i've decided to make my own dropdown from scratch - also wanted to
  avoid using libraries for this
- We start off with the type definition where the dropdown has an id (to be
  referred to - specifically one that is passed down from the grouping options
  parent that passes down an id from the useId hook from react.)
  - as well as the types of the other props that would be passed down from the
    grouping options
- the dropdown function itself lists its own listid to refer to the differnt
  options
- has a ref to refer to the div that surrounds the dropdown area. Since the
  native dropdown usually deals with this, this is one of the first of many
  examples where dropdown logic needed to be coded in from scratch. Here, a
  useEffect is defined to listen out for any pointerdown events (includes
  pushing on a mobile screen). If, during the event being fired, the thing being
  clicked is not contained within the div that defines the drop down, then the
  dropdown itself gets dismissed (done by setting its open state to false)
  - Defined in a use effect where the listener is attached when open is true.
    The clenup function is returned when open changes or when the component
    unmounts.
- We then have a few helper functions: expand and select. expand takes in an
  index as an argument and passes it into the setActiveIndex state which is
  responsible for active styling, then opens up the dropdown.
  - the expand function also serves a dual purpose. If a user navigates throught
    the dropdown using the 'home' or 'end' keys on their keyboard, then it will
    set the activeIndex to the relevant spot. Home key will set active index to
    0 without actually selecting the option and the end key does the same for
    the last option
  - the select function will take an index, check if this index exists in our
    options array and set the value to this option before closing the menu
    - it does this through the onChange function defined in the props - making
      this a controlled component
    - Decided not to make it too generic for my use case
  - used onClick of an option and also on space when an activeIndex is set to an
    option
- next up we have the handleKeyDown function. This manually sets up some
  accessibility features that might be needed for the drop down.
  - the arrowup and down keys share a lot of logic so they're both clumped into
    one switch case with a ternary to separate the two.
  - first we prevent default behaviour to stop any actions we don't want like
    the page jumping around, then we set the direction to 1 for arrowdown and -1
    for arrowup. If we're focused on the psedo select then hitting down or up
    will open the dropdown list.
  - next we set the active index based on the current index and we progress
    through the list if we hit arrowdown (moves down on screen) and backwards
    through the list with arrowup (moves up on screen)
    - this works by taking the current index, adding direction and the length of
      options then dividing it by the length of options. Whatever the remainder
      is is what we set the index to
    - it is done like this so users can cycle through the list and loop from
      start to end or end to start
    - for example, if options.length is 3 and we are currenlty on index 2.
      Hitting down would set direction to 1 and add this to the index. 2 + 1,
      then we add options.length so 2 + 1 + 3 = 6. Then we divide by
      options.length, 3. 6 / 3 = 2. This is a neat number with no remainder so
      index is set to 0, meaning a user on the last option, hitting down, would
      return to the start.
  - enter and space buttons trigger an option if the menu is already open and
    opens the menu if not.
  - Esc and tab close the dropdown

- The jsx of the dropdown was touched on earlier, but it is essentially a div
  which houses a button and an unordered list. The button is disguised as a
  dropdown so that we're able to implement our custom styling and uses all the
  correct aria props to ensure accessbility.
  - e.g., role="combobox" tells screenreaders this isn't a regular button
- the button itself contains an svg that defines the downwards chevron which
  flips upside down on open
- on open, the unordered list is rendered and uses a map to render all the
  options.
  - Each option also renders a cool little tick svg that matches the thememing
    when an option is selected

### step 28

Lot of UI polish in the last few commits:

- best bid, ask and spread now appear as singular rows on mobile views instead
  of the cards that exist on larger screens
- grouping controls stack below the order book description on smaller screens
- fixed the heartbeat graphic - was breaking on smaller screens
  - utilised ResizeObserver api from browser
  - what this does is provide pixel perfect coordinates so that when the pulse
    svg is painted, it can aim its center at the center of the panel. This way,
    the animation can happen consistently at any size while still keeping the
    benefits of crisp definition due to being vector based
- Decided to get rid of the data freshness card
  - felt like bloat. I added one row to the diagnostics panel instead to convey
    the same information.
  - simplified app architecture too since DataFreshness component no longer
    needed, just the stale boolean fed right into FeedStatus

- Finally, just added some animations to smooth out all the visibly interactable
  parts of the application.
  - added a 160 ms transition to the theme switch slider
  - added a 160 ms transition to the unordered list in the dropdown. Fades in
    and slides down a bit too. Opposite on close
    - had to switch from conditionally rendering the list to always rendering it
      but shwoing / hiding with css + the data-open prop in the ul
  - the list itself also has some animations with selected styling. Keying
    through the list or hovering from option to option has linear fading

### step 29

Early feedback for this project included a lot of confusion about what the
dashboard is. This makes sense as it is quite a specific product for a niche
group of users but I decided to bake some clarity into the dashboard. I did this
by adding some tooltips where I thought relevant (the diagnostics panel being a
big one - quite confusing for users to see a heartbeat monitor and have no
explanation for what it does)

A lot of the explanations are in the journal.md but it has become so large now
it is unrealistic to expect any user to comb through it in the github repo.
Phase 1 of this upgrade is just making sure users know what they're looking at.

The tooltip exists under the 'HelpButton' component which has two ready to go
svgs that are rendered based on which prop is passed in. It then utilises the
native HTML popover api to render a panel that describes what a component is
doing. With useRef, the values are presered across re-renders without triggering
new ones. useRef also handles the timing and closes the panel after 200 ms of a
hover, unless the openOnHover prop is true where the panel stays open -
especially helpful on mobile where hovering isn't an option.

Additionally, I implemented client side routing into the application using React
Router to add a few more tabs a user can explore in this project. One of them is
the about page just to get a bit more context on the application.

In this process, the useOrderBook hook was moved into the Dashboard. This means
navigating away from the main dashboard closes the websocket connection. This
means the data streaming in from Coinbase will stop when a user isn't on a page
where they can view the data.

Next, I will import the journal directly into the dashboard with meaningful
titles per significant step, and a search feature to allow users to look through
it.

### step 30

Originally, I asked 6.3 Astra to paste my journal markdown file into the
'Journal' tab in my navbar. It ended up formatting the journal into very
digestible articles, all presented nicely with tags explaining the topic, titles
to introduce the article, and summaries of my journal entries as a subtitle.

It set up a complicated script that parsed through my journal entries and
generated html pages at build time. I was not a fan of the complexity this
introduced to the project so stripped away a bunch of features in the articles
themselves as well as the repo itself.

Instead, I shuffled the architecture to have the html pages generated explicitly
before publishing. They all live in src/journal/articles now. Previously, the
scripts would parse the journal file and use it to generate the html pages
automatically on every build. The tradeoff here is that if I go back and edit
old journal entries, I would need to regenerate the html files that cover those
sections in the articles. I am okay with this tradeoff as I do not plan on
editing old journal entries. Any edits will be appended entries. For clarity, I
am using AI to generate the article titles and summaries but the entries
themselves are all still me.

The result is over 30 pages of content. This is a lot of content to read through
and a lot to load on first entry of a website. Because of this, I decided to
implement lazy loading. React.lazy allows the loading of the journal component
only when the actual journal is being visited. For this specific project, the
main usecase is the orderbook so it would be excessive to load the entire
journal for users who only want to use the dashboard. Additionally, even if a
user does choose to click on journals, the 'import.meta.glob' logic is
responsible for loading individual articles only when someone opens it. This
way - the entire, lengthy journal isn't loaded in when a user only wants to read
a single article. To support this feature, I've also added a Suspense fallback
to render some loading text if the article is still being fetched.

In conclusion, the journal.md file is still the source of truth, with a new
articles.json file that keeps track of the article metadata and navigation.
publish-journal.mjs is the remnants of the complicated script, whittled down
only to convert Markdown into HTML and to validate content. This uses a
dependency called 'markdown-it' to help with the formatting.
