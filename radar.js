const BLOCKED_PRODUCTS = ['yuoafl'] // one-time $19 PDF, not the monthly feed
function checkoutUrl(value) {
  try {
    const url = new URL(value || '')
    const slug = url.pathname.split('/').pop()
    const host = url.hostname.toLowerCase()
    if (url.protocol !== 'https:' || url.username || url.password) return null
    if (host !== 'gumroad.com' && !host.endsWith('.gumroad.com')) return null
    if (!/^\/l\/[A-Za-z0-9_-]+$/.test(url.pathname) || /placeholder/i.test(slug)) return null
    if (BLOCKED_PRODUCTS.includes(slug)) return null
    return url
  } catch { return null }
}
const checkout = window.SALE_ENABLED === true ? checkoutUrl(window.PRO_CHECKOUT_URL) : null
if (checkout) {
  for (const link of document.querySelectorAll('[data-pro]')) {
    const url = new URL(checkout.href)
    for (const [key, value] of Object.entries({source:'ghpages', medium:'seo',
      campaign:document.body.dataset.page, content:link.dataset.pro})) {
      url.searchParams.set('utm_' + key, value)
    }
    link.href = url.href
    link.removeAttribute('aria-disabled')
  }
  const note = document.querySelector('#pro small')
  if (note) note.textContent = 'Secure checkout on Gumroad. Cancel anytime.'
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
