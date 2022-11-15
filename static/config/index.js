/**
 * 开发环境
 */
;(function () {
  window.SITE_CONFIG = {}
  window.SITE_CONFIG['baseUrl'] = 'https://agaid.microripples.cn'
  // window.SITE_CONFIG['baseUrl'] = 'http://127.0.0.1:1337'
  // window.SITE_CONFIG['baseUrl'] = 'http://192.168.88.166:5337'
  // window.SITE_CONFIG['baseUrl'] = 'http://strapi.microripples.cn:1337'
  
  window.SITE_CONFIG['attachmentUrl'] = window.SITE_CONFIG.baseUrl + '/attachment/'

  // cdn地址 = 域名 + 版本号
  window.SITE_CONFIG['domain'] = './' // 域名
  window.SITE_CONFIG['version'] = ''   // 版本号(年月日时分)
  window.SITE_CONFIG['cdnUrl'] = window.SITE_CONFIG.domain + window.SITE_CONFIG.version
})()
