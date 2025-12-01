export default eventHandler(async (event) => {
  // Mock data for transaction types - these would normally come from database
  return [
    { label: 'Indbetaling', value: 'credit' },
    { label: 'Udbetaling', value: 'debit' },
    { label: 'Overførsel', value: 'transfer' }
  ]
})