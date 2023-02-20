<template>
    <div class="panel">
        <div v-for="item in dataList" class="">
            <div v-if="showHead" class="text-h4 text-left text-bold">{{item.title}}</div>
            <div v-for="sub in item.items" class="flex flex-ai-start">
                <div class="text-h5 text-right text-ellipsis" :style="{'width': labelWidth}" :title="sub.title">{{sub.title}}</div>
                <span class="wl-margin-right-xs">：</span>
                <div class="flex-main text-h5 text-left">
                    {{handleGetValue(sub)}}
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'signInfo',
    props: {
        info: {
            type: String,
            default: ''
        },
        showHead: {
            type: Boolean,
            default: false
        },
        labelWidth: {
            type: String,
            default: '100px'
        }
    },
    data() {
        return {
            dataList: []
        }
    },
    created () {
        this.handleSetData()
    },
    methods: {
        handleSetData() {
            if (this.info) {
                this.dataList = JSON.parse(this.info)
            }
        },
        handleGetValue(item) {
            let val = []
            if (item.type == 'input') {
                item.options.forEach(v => {
                    let str = v.prefix + v.value + v.suffix
                    val.push(str)
                })
            } else if (item.type == "radio" && item.value != '' && item.value != undefined) {
                let v = item.options[item.value]
                if (v.type == 3) {
                    v.options.forEach(sub => {
                        val.push((sub.prefix+ '：[' + sub.value + ']' + sub.suffix))
                    })
                } else {
                    val.push(v.value)
                }
            } else if (item.type == "checkbox") {
                item.options.forEach((v, idx) => {
                    if (item.value.include(idx)) {
                        if (v.type == 2) {
                            val.push(v.value+'，'+v.prefix+v.other)
                        } else {
                            val.push(v.value)
                        }
                    }
                })
            }
            return val.join(',')
        }
    }
}
</script>
<style lang="scss" scoped>
</style>
