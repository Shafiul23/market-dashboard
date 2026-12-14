type PageMetadataProps = {
  title: string
  description: string
}

export function PageMetadata({ title, description }: PageMetadataProps) {
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
    </>
  )
}
