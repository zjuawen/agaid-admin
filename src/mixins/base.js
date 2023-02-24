import Vue from 'vue'

export const base = {
  data () {
    return {
      baseUrl: window.SITE_CONFIG.baseUrl,
      attachmentPath: window.SITE_CONFIG.attachmentUrl,
      uploadAction: this.$http.getUrl('upload'),
      uploadHeader: {
        'Authorization': 'Bearer ' + this.$cookie.get('AGAID_WEB_TOKEN')
      },
      uploadData: {
        'fileInfo': JSON.stringify({alternativeText: 'webadmin', caption: 'webadmin'}),
        'path': ('webadmin/'+this.handleFormatDate(new Date(), 'date-upload'))
      },
      uploadLoading: {
        image: false,
        video: false
      },
      dictKey: 'dict_',
      dictData: {},
      authStatusCls: ['info', 'success', 'warning'],
      showMedia: false,
      mediaKey: '',
      mediaAccept: '',
    }
  },
  computed: {
  },
  created () {
  },
  mounted() {
  },
  methods: {
    handleSetFilePath(id) {
      return this.$http.getUrl(['files_viewer', id])
    },
    handleFetchCount(key, params, callback) {
        delete params['_start']
        delete params['_limit']
        this.$http.request(key, params, false, true).then(({data}) => {
          callback((+data||0))
        }).catch(() => {
          callback(0)
        })
    },
    handleSetAttachmentPath(url) {
      if (url.startsWith('http') || url.startsWith('https')) {
        return url
      }
      return this.baseUrl + url
    },
    handleShowMedia(key, accept) {
        this.mediaKey = key
        this.mediaAccept = accept || ''
        this.showMedia = true
    },
    handleExchange(params, callback) {
        this.$http.request('exchangegoods_exchange', params, false, true).then(({data}) => {
            callback && callback(data)
        })
    },
    // 媒体库选择
    handleMediaCallback(file) {
        if (this.mediaKey) {
            this.$set(this.dataForm, this.mediaKey, file)
        }
    },
    progressFormat(percentage) {
      return percentage >= 100 ? '100%' : `${percentage}%`;
    },
    handleUploadImageProgress(event, file, fileList) {
        if (event.percent>=100) {
            this.$set(this.uploadLoading, 'image', true)
        }
    },
    handleUploadVideoProgress(event, file, fileList) {
        if (event.percent>=100) {
            this.$set(this.uploadLoading, 'video', true)
        }
    },
    // 获取字典
    getDataDict (val, callback) {
        if (!val) {
            this.$message.error('缺少key')
            return
        }
        let isarray = val.constructor === Array
        let key = isarray ? val : [val]

        this.$http.request('dict_list', { type_in: key }, false).then(({data}) => {
            if (data) {
                this.dictData = this.dictClassify(data, key)
                callback && callback()
            } else {
                this.$message.error('获取字典失败')
            }
        })
    },
    // 字典分组
    dictClassify (data, key) {
        let obj = {}, dictKey = this.dictKey
        for (var i = 0; i <= key.length - 1; i++) {
            obj[dictKey + key[i]] = {name: '', list: []}
        }
        if (data && data.length > 0) {
            for (let i = 0; i <= data.length - 1; i++) {
                let item = data[i]
                if (obj.hasOwnProperty(dictKey + item.type)) {
                    obj[dictKey + item.type].name = item.type
                    obj[dictKey + item.type].list.push(item)
                }
            }
        }
        return obj
    },
    // 获取字典by className
    getDictByClassName (className) {
        let items = []
        let key = this.dictKey + className
        if (this.dictData.hasOwnProperty(key)) {
            items = this.dictData[key].list
        }
        return items
    },
    // 字典翻译
    transDict (className, itemValue) {
        let cn = ''
        let key = this.dictKey + className
        if (this.dictData.hasOwnProperty(key)) {
            let itemList = this.dictData[key].list
            for (let i = 0; i <= itemList.length - 1; i++) {
                if (itemList[i].code == itemValue) {
                    cn = itemList[i].value
                    break
                }
            }
        }
        return cn
    },
    // 字典列表转对象使用
    handleTranslateDictToObj(item) {
        let dictItems = {}
        item.forEach(val => {
            dictItems[val.type + '_' + val.code] = val.value
        })
        return dictItems
    },
    // 获取媒体类型
    handleGetMediaType(mime) {
        let str = mime.split('/')
        if (str && str.length > 0) {
            return str[0]
        }
        return 'none'
    },
    // 时间显示
    handleDateView(tsString) {
      if (!tsString) {
        return ''
      }
      return this.handleFormatDate(new Date(tsString).toLocaleString("cn", {hour12: false}), 'full');
    },
    // 日期格式化 yyyy-MM-dd
    handleFormatDate(d, type) {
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
        let month = this.addDatePrefix(date.getMonth() + 1)
        let day = this.addDatePrefix(date.getDate())
        let hour = this.addDatePrefix(date.getHours())
        let minute = this.addDatePrefix(date.getMinutes())
        let second = this.addDatePrefix(date.getSeconds())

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
    },
    // 给日、月添加前缀0
    addDatePrefix (d) {
        return `0${d}`.slice(-2)
    },
    // 文本换行符替换
    handleTransWord(text) {
      if (!text) {
        return '无'
      }
      let content = text.replace(/\n\n/g,'<br/>')
      return content
    },
    jumpNumber(key, start, end, time=50) {
      this[key] = start
      let endNum = end
      let lastNum = ''  //小数
      let digit = 0 //小数位数
      let step = 0  //累加步长
      const len = parseInt(end).toString().length
        //判断是小数
        if(parseInt(end) !== end) {
            endNum = parseInt(end)
            lastNum = end.toString().split('.')[1]
            digit = lastNum.length
        }
        const getRandomNum = function (len) {
        let point = ''
        for(let i = 1; i <= len; i++) {
          point = point + parseInt(Math.random() * 10)
        }
        return point
      }
        const timer = setInterval(() => {
            if(this[key] < (endNum - step)) {
                step++
                //小数
                let point = getRandomNum(digit)
                //数据过大，后面几位数随机跳动
                if(len >= 6) {
                  let bigNumber = getRandomNum(len - 3)
                  const leng = parseInt(start).toString().length
                  const length = leng - bigNumber.length
                  //截取随机数前面的数
                  const cur = length <= 0 ? parseInt(start) : parseInt(start.toString().slice(0, length))
                  start = cur + step + bigNumber + '.' + point
                } else {
                  start = parseInt(start) + step + '.' + point
                }
                this[key] = parseFloat(start)
            } else {
                clearInterval(timer)
                this[key] = end
            }
        }, time)
    }
  }
}
