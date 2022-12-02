import Vue from 'vue'
import router from '@/router'
import store from '@/store'



  // 给日、月添加前缀0
function addDatePrefix (d) {
    return `0${d}`.slice(-2)
}
/**
 * 获取uuid
 */
export function getUUID () {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    return (c === 'x' ? (Math.random() * 16 | 0) : ('r&0x3' | '0x8')).toString(16)
  })
}

/**
 * 是否有权限
 * @param {*} key
 */
export function isAuth (key) {
  return JSON.parse(sessionStorage.getItem('permissions') || '[]').indexOf(key) !== -1 || false
}

/**
 * 树形数据转换
 * @param {*} data
 * @param {*} id
 * @param {*} pid
 */
export function treeDataTranslate (data, id = 'id', pid = 'parentId', childrenStr = 'children') {
  var res = []
  var temp = {}
  for (var i = 0; i < data.length; i++) {
    temp[data[i][id]] = data[i]
  }
  for (var k = 0; k < data.length; k++) {
    if (temp[data[k][pid]] && temp[data[k][pid]][id] != 0 && data[k][id] !== data[k][pid]) {
      if (!temp[data[k][pid]][childrenStr]) {
        temp[data[k][pid]][childrenStr] = []
      }
      // if (!temp[data[k][pid]]['_level']) {
      //   temp[data[k][pid]]['_level'] = 1
      // }
      // data[k]['_level'] = temp[data[k][pid]]._level + 1
      temp[data[k][pid]][childrenStr].push(data[k])
    } else {
      res.push(data[k])
    }
  }
  res = setTreeLevel(res, childrenStr, 1)
  console.log(res)
  return res
}

function setTreeLevel(items, childrenStr, level) {
  items.forEach(v => {
    v['_level'] = level
    if (v[childrenStr] && v[childrenStr].length > 0) {
      setTreeLevel(v[childrenStr], childrenStr, level + 1)
    }
  })
  return items
}
/**
 * 清除登录信息
 */
export function clearLoginInfo () {
  Vue.cookie.delete('AGAID_WEB_TOKEN')
  sessionStorage.removeItem("toke")
  store.commit('resetStore')
  router.options.isAddDynamicMenuRoutes = false
}

   // 日期格式化 yyyy-MM-dd
export function handleFormatDate(d, type) {
    if (!d) {
        return ''
    }
    let date = null
    if (d instanceof Date) {
        date = d
    } else {
        d = d.replace(/-/g, '/')
        date = new Date(d)
    }
    let year = date.getFullYear()
    let month = addDatePrefix(date.getMonth() + 1)
    let day = addDatePrefix(date.getDate())
    let hour = addDatePrefix(date.getHours())
    let minute = addDatePrefix(date.getMinutes())
    let second = addDatePrefix(date.getSeconds())

    if (type == 'month') {
      return `${month}-${day}`
    } else if (type == 'date') {
      return `${year}-${month}-${day}`
    } else if (type == 'date-upload') {
      return `${year}${month}${day}`
    } else if (type == 'time') {
      return `${hour}:${minute}:${second}`
    } else {
      return `${year}-${month}-${day} ${hour}:${minute}:${second}`
    }
}
