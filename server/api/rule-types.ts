export default eventHandler(async (event) => {
  // Mock data for rule types - these would normally come from database
  return [
    { label: 'Standard regel', value: 'default' },
    { label: 'Undtagelse', value: 'exception' },
    { label: 'Engangsregel', value: 'temporary' }
  ]
})