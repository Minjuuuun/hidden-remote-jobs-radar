if (/^https:\/\/(?:www\.)?whop\.com\/[^\s]+$/i.test(window.WHOP_PRO_URL)) {
  for (const link of document.querySelectorAll('[data-pro]')) {
    const url = new URL(window.WHOP_PRO_URL)
    for (const [key, value] of Object.entries({source:'ghpages', medium:'seo',
      campaign:document.body.dataset.page, content:link.dataset.pro})) {
      url.searchParams.set('utm_' + key, value)
    }
    link.href = url.href
    link.removeAttribute('aria-disabled')
  }
  document.querySelector('#pro small').textContent = 'Checkout through Whop.'
}
const input = document.querySelector('input')
if (input) {
  const ats = document.querySelector('#ats'), role = document.querySelector('#role')
  const rows = Array.from(document.querySelectorAll('.row'))
  function filter() {
    const words = input.value.toLowerCase().trim().split(/\s+/)
    let count = 0
    for (const row of rows) {
      row.hidden = (ats.value && ats.value !== row.dataset.source) ||
        (role.value && role.value !== row.dataset.role) ||
        !words.every(word => row.textContent.toLowerCase().includes(word))
      if (!row.hidden) count++
    }
    document.querySelector('output').textContent = count
    document.querySelector('#empty').hidden = count > 0
  }
  input.oninput = ats.onchange = role.onchange = filter
  const clear = document.querySelector('button')
  if (clear) clear.onclick = () => {
    input.value = ats.value = role.value = ''
    filter()
    input.focus()
  }
  filter()
}
