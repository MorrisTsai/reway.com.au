// A file URL cannot import the local practice modules or reach the grading API.
if (location.protocol === 'file:') {
  location.replace('http://127.0.0.1:8776/pte/practice/' + location.hash)
} else {
  import('./studio.mjs?v=187-seo').catch(() => {
    document.getElementById('app').textContent = location.port === '8776' ? '练习页面加载失败，请重新启动 Start-PTE.cmd 并刷新。' : '练习页面加载失败，请刷新重试。'
  })
}


const menu = document.querySelector('.menu-toggle')
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(document.querySelector('.site-nav').classList.toggle('is-open'))))
