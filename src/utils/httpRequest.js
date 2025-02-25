import Vue from 'vue'
import axios from 'axios'
import router from '@/router'
import qs from 'qs'
import merge from 'lodash/merge'
import { clearLoginInfo, handleFormatDate } from '@/utils'

// +-------------------------------------
// | 接口Api配置
// +--------------------------------------
// | ['本地测试接口','远程接口','请求类型：1-GET,2-POST', '是否第三方接口，默认false']
// +--------------------------------------
const debug = false
const _vue = new Vue()
const methods = { GET: 'get', POST: 'post', PUT: 'PUT', DELETE: 'DELETE' }
const urlPrefixLocal = './data/'
const urlPrefixRemote = '' // 远程 url 前缀
const urlConfig = {
  // 登陆
  login:                    ['', '/auth/local', methods.POST],
  user_info:                ['', '/users/me', methods.GET],
  ueditor:                  ['', '/ueditor', methods.GET],
  ueditor_upload:           ['', '/ueditor', methods.POST],

  dict_list:                ['', '/dicts', methods.GET],
  dict_count:               ['', '/dicts/count', methods.GET],
  dict_info:                ['', '/dicts/${0}', methods.GET],
  dict_update:              ['', '/dicts/${0}', methods.PUT],
  dict_save:                ['', '/dicts', methods.POST],
  dict_delete:              ['', '/dicts/${0}', methods.DELETE],

  upload:                   ['', '/upload', methods.POST],
  upload_files:             ['', '/upload/files', methods.GET],
  upload_files_count:       ['', '/upload/files/count', methods.GET],
  upload_files_delete:      ['', '/upload/files/${0}', methods.DELETE],
  upload_thumb:             ['', '/attachment/thumb', methods.POST],

  files_viewer:             ['', '/attachment/${0}', methods.GET],

  about:                    ['', '/about', methods.GET],
  about_save:               ['', '/about', methods.PUT],

  contact:                  ['', '/contact', methods.GET],
  contact_save:             ['', '/contact', methods.PUT],

  articles_list:            ['', '/articles', methods.GET],
  articles_count:           ['', '/articles/count', methods.GET],
  articles_info:            ['', '/articles/${0}', methods.GET],
  articles_save:            ['', '/articles', methods.POST],
  articles_update:          ['', '/articles/${0}', methods.PUT],
  articles_delete:          ['', '/articles/${0}', methods.DELETE],
  articles_publish:         ['', '/articles/publish/${0}', methods.POST],
  articles_unpublish:       ['', '/articles/unpublish/${0}', methods.POST],

  atnews_list:              ['', '/atnews', methods.GET],
  atnews_count:             ['', '/atnews/count', methods.GET],
  atnews_info:              ['', '/atnews/${0}', methods.GET],
  atnews_save:              ['', '/atnews', methods.POST],
  atnews_update:            ['', '/atnews/${0}', methods.PUT],
  atnews_delete:            ['', '/atnews/${0}', methods.DELETE],
  atnews_publish:           ['', '/atnews/publish/${0}', methods.POST],
  atnews_unpublish:         ['', '/atnews/unpublish/${0}', methods.POST],

  bulletins_list:           ['', '/bulletins', methods.GET],
  bulletins_count:          ['', '/bulletins/count', methods.GET],
  bulletins_info:           ['', '/bulletins/${0}', methods.GET],
  bulletins_save:           ['', '/bulletins', methods.POST],
  bulletins_update:         ['', '/bulletins/${0}', methods.PUT],
  bulletins_delete:         ['', '/bulletins/${0}', methods.DELETE],
  bulletins_publish:        ['', '/bulletins/publish/${0}', methods.POST],
  bulletins_unpublish:      ['', '/bulletins/unpublish/${0}', methods.POST],

  carousels_list:           ['', '/carousels', methods.GET],
  carousels_count:          ['', '/carousels/count', methods.GET],
  carousels_info:           ['', '/carousels/${0}', methods.GET],
  carousels_save:           ['', '/carousels', methods.POST],
  carousels_update:         ['', '/carousels/${0}', methods.PUT],
  carousels_delete:         ['', '/carousels/${0}', methods.DELETE],

  category_list:            ['', '/categories', methods.GET],
  category_count:           ['', '/categories/count', methods.GET],
  category_info:            ['', '/categories/${0}', methods.GET],
  category_save:            ['', '/categories', methods.POST],
  category_update:          ['', '/categories/${0}', methods.PUT],
  category_delete:          ['', '/categories/${0}', methods.DELETE],

  customers_list:           ['', '/customers', methods.GET],
  customers_count:          ['', '/customers/count', methods.GET],
  customers_info:           ['', '/customers/${0}', methods.GET],
  customers_save:           ['', '/customers', methods.POST],
  customers_update:         ['', '/customers/${0}', methods.PUT],
  customers_delete:         ['', '/customers/${0}', methods.DELETE],
  
  consults_list:            ['', '/consults', methods.GET],
  consults_count:           ['', '/consults/count', methods.GET],
  consults_info:            ['', '/consults/${0}', methods.GET],
  consults_save:            ['', '/consults', methods.POST],
  consults_update:          ['', '/consults/${0}', methods.PUT],
  consults_delete:          ['', '/consults/${0}', methods.DELETE],

  professors_list:          ['', '/professors', methods.GET],
  professors_count:         ['', '/professors/count', methods.GET],
  professors_info:          ['', '/professors/${0}', methods.GET],
  professors_save:          ['', '/professors', methods.POST],
  professors_update:        ['', '/professors/${0}', methods.PUT],
  professors_delete:        ['', '/professors/${0}', methods.DELETE],

  site_config:              ['', '/config', methods.GET],
  site_config_save:         ['', '/config', methods.PUT],

  sys_role_list:            ['', '/sys-roles', methods.GET],
  sys_role_info:            ['', '/sys-roles/${0}', methods.GET],
  sys_role_save:            ['', '/sys-roles', methods.POST],
  sys_role_update:          ['', '/sys-roles/${0}', methods.PUT],
  sys_role_delete:          ['', '/sys-roles/${0}', methods.DELETE],

  sys_menu:                 ['', '/sys-menus', methods.GET],
  sys_menu_me:              ['', '/sys-menus/me', methods.POST],
  sys_menu_info:            ['', '/sys-menus/${0}', methods.GET],
  sys_menu_save:            ['', '/sys-menus', methods.POST],
  sys_menu_update:          ['', '/sys-menus/${0}', methods.PUT],
  sys_menu_delete:          ['', '/sys-menus/${0}', methods.DELETE],

  sys_users:                ['', '/users', methods.GET],
  sys_users_info:           ['', '/users/${0}', methods.GET],
  sys_users_save:           ['', '/sys-user/create', methods.POST],
  sys_users_update:         ['', '/users/${0}', methods.POST],
  sys_users_delete:         ['', '/users/${0}', methods.DELETE],

  tags_list:                ['', '/tags', methods.GET],
  tags_count:               ['', '/tags/count', methods.GET],
  tags_info:                ['', '/tags/${0}', methods.GET],
  tags_save:                ['', '/tags', methods.POST],
  tags_update:              ['', '/tags/${0}', methods.PUT],
  tags_delete:              ['', '/tags/${0}', methods.DELETE],

  signs_list:                ['', '/signs', methods.GET],
  signs_count:               ['', '/signs/count', methods.GET],
  signs_info:                ['', '/signs/${0}', methods.GET],
  signs_save:                ['', '/signs', methods.POST],
  signs_update:              ['', '/signs/${0}', methods.PUT],
  signs_delete:              ['', '/signs/${0}', methods.DELETE],

  messages_list:             ['', '/messages', methods.GET],
  messages_count:            ['', '/messages/count', methods.GET],
  messages_info:             ['', '/messages/${0}', methods.GET],
  messages_save:             ['', '/messages', methods.POST],
  messages_update:           ['', '/messages/${0}', methods.PUT],
  messages_delete:           ['', '/messages/${0}', methods.DELETE],

  integrals_list:             ['', '/integrals', methods.GET],
  integrals_count:            ['', '/integrals/count', methods.GET],
  integrals_info:             ['', '/integrals/${0}', methods.GET],
  integrals_add:              ['', '/integrals/add', methods.POST],
  integrals_save:             ['', '/integrals', methods.POST],
  integrals_update:           ['', '/integrals/${0}', methods.PUT],
  integrals_delete:           ['', '/integrals/${0}', methods.DELETE],

  exchangegoods_list:              ['', '/exchangegoods', methods.GET],
  exchangegoods_count:             ['', '/exchangegoods/count', methods.GET],
  exchangegoods_info:              ['', '/exchangegoods/${0}', methods.GET],
  exchangegoods_save:              ['', '/exchangegoods', methods.POST],
  exchangegoods_update:            ['', '/exchangegoods/${0}', methods.PUT],
  // exchangegoods_delete:            ['', '/exchangegoods/${0}', methods.DELETE],
  exchangegoods_publish:           ['', '/exchangegoods/publish/${0}', methods.POST],
  exchangegoods_unpublish:         ['', '/exchangegoods/unpublish/${0}', methods.POST],
  exchangegoods_exchange:      ['', '/exchangegoods/exchange', methods.POST],


  exchangeorders_list:              ['', '/exchangeorders', methods.GET],
  exchangeorders_count:             ['', '/exchangeorders/count', methods.GET],
  exchangeorders_info:              ['', '/exchangeorders/${0}', methods.GET],
  exchangeorders_save:              ['', '/exchangeorders', methods.POST],
  exchangeorders_update:            ['', '/exchangeorders/${0}', methods.PUT],
  exchangeorders_delete:            ['', '/exchangeorders/${0}', methods.DELETE],

}

// +-------------------------------------
// | 获取接口URL
// +--------------------------------------
// | val  对应api的key
// +--------------------------------------
const getUrl = val => {
  if (!val) {
    return null
  }
  let isarray = val.constructor === Array
  let key = isarray ? val.shift() : val
  let url = urlConfig[key]
  if (!url) {
    return null
  }
  let urlLocal = urlPrefixLocal + url[0]
  // restful api 存在 url 需要拼接的情况，所以为了解决 'url/url/url/${0}' 这样的配置，使用了 mix() 方法
  let urlRemote = isarray ? mix(url[1], val) : url[1]
  // 如果没有配置远程 url，则采用本地 url，适用于有的数据在非 debug 模式下也采用本地 url 的情况
  let _url = urlRemote
  if (!urlRemote.startsWith('http')) {
    _url = debug || !urlRemote ? urlLocal : urlPrefixRemote + urlRemote
  }
  var isThird = url[3] ? url[3] : false
  return [_url, url[2], isThird]
}

// +-------------------------------------
// | urlConfig占位符${0}替换
// +--------------------------------------
// | str  对应api的key
// | group  要替换的值
// +--------------------------------------
const mix = (str, group) => {
  return str.replace(/\$\{[^{}]+\}/gm, function (m, n) {
    n = m.slice(2, -1)
    return group[n] !== void 1 ? group[n] : ''
  })
}

const http = axios.create({
  timeout: 1000 * 30,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json; charset=utf-8'
  }
})

/**
 * 请求拦截
 */
http.interceptors.request.use(config => {
  if (config.url.indexOf('auth/local') == -1) {
    config.headers['Authorization'] = 'Bearer ' + Vue.cookie.get('AGAID_WEB_TOKEN') // 请求头带上token
  }
  return config
}, error => {
  return Promise.reject(error)
})

/**
 * 响应拦截
 */
http.interceptors.response.use(response => {
  if (response.data && response.data.code === 401) { // 401, token失效
    clearLoginInfo()
    router.push({ name: 'login', params: { isError: true, msg: '会话超时，请重新登录！'} })
  }
  return response
}, error => {
  console.log(error.response)
  let data = error.response.data.data
  _vue.$message.error(data[0].messages[0].message)
  return Promise.reject(error.response)
})

http.getUrl = (val) => {
  var uri = getUrl(val)
  return http.adornUrl(uri[0])
}
/**
 * 请求地址处理
 * @param {*} actionName action方法名称
 */
http.adornUrl = (actionName) => {
  // 非生产环境 && 开启代理, 接口前缀统一使用[/proxyApi/]前缀做代理拦截!
  return (process.env.NODE_ENV !== 'production' && process.env.OPEN_PROXY ? '/proxyApi' : window.SITE_CONFIG.baseUrl) + actionName
}

/**
 * get请求参数处理
 * @param {*} params 参数对象
 * @param {*} openDefultParams 是否开启默认参数?
 */
http.adornParams = (params = {}, openDefultParams = true) => {
  var defaults = {
    't': new Date().getTime()
  }
  return openDefultParams ? merge(defaults, params) : params
}

/**
 * post请求数据处理
 * @param {*} data 数据对象
 * @param {*} openDefultdata 是否开启默认数据?
 * @param {*} contentType 数据格式
 *  json: 'application/json; charset=utf-8'
 *  form: 'application/x-www-form-urlencoded; charset=utf-8'
 */
http.adornData = (data = {}, openDefultdata = true, contentType = 'json') => {
  var defaults = {
    't': new Date().getTime()
  }
  data = openDefultdata ? merge(defaults, data) : data
  return contentType === 'json' ? JSON.stringify(data) : qs.stringify(data)
}

// +-------------------------------------
// | request请求封装
// +--------------------------------------
// | urlPara  对应api的key
// | types 传递方式(1,GET,2,POST)
// | data  传递数据对象
// +--------------------------------------
http.request = (urlPara, data = {}, openDefultdata = false, checkParams = false, contentType = 'json', timeout = 1000 * 30) => {
  // 获取api url及配置
  var _url = getUrl(urlPara)
  if (!_url) { return }
  var url = _url[0]
  var _method = _url[1]
  // var isThird = _url[2]
  var _data = null
  if (checkParams && data.constructor === Object) {
    for (var key in data) {
      if (data[key] === '') {
        delete data[key]
      }
    }
  }
  if (_method === methods.GET) {
    _data = {params: http.adornParams(data, openDefultdata)}
  } else {
    _data = {data: http.adornData(data, openDefultdata, contentType)}
  }
  var config = {
    url: http.adornUrl(url),
    method: _method
  }
  if (timeout) {
    config.timeout = timeout
  }
  config = _data ? merge(config, _data) : config
  return http(config)
}

const uploadFile = (file, callback) => {
  let params = new FormData()
  params.append('files', file.blob())
  params.append('fileInfo', JSON.stringify({alternativeText: 'webadmin', caption: 'webadmin'}))
  params.append('path', ('webadmin/'+ handleFormatDate(new Date(), 'date-upload')))
  let config = {
      headers: { //添加请求头
          'Content-Type': 'multipart/form-data',
          'Authorization': 'Bearer ' + Vue.cookie.get('AGAID_WEB_TOKEN')
      }
  }

  axios.post(http.getUrl('upload'), params, config).then(({data}) => {
      if (data && data.length > 0) {
        callback && callback(data)
      }
  }).catch((res) => {
    callback(data)
  })
}

http.upload = (file, callback) => {
  // 图片类型且大于600kb进行压缩
  if ((file.size / 1024) > 600 && file.type.indexOf('image/') == 0) {
    _vue.$lrz(file).then((rst) => {
      let fileLRZ = new window.File([rst.file], rst.origin.name, {type: rst.origin.type})
      uploadFile(fileLRZ, callback)
    })
  } else {
    uploadFile(file, callback)
  }    
}

export default http
