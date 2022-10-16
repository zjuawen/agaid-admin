<template>
    <el-select v-model="selValue" :clearable="clearable" :placeholder="placeholder" @change="handleChange">
        <el-option
            v-for="item in dictItems"
            :key="item.id"
            :label="item.value"
            :value="item.code">
        </el-option>
    </el-select>
</template>

<script>
export default {
    name: 'select-status',
    props: {
        value: {
            type: [String, Number],
            default: ''
        },
        statusName: {
            type: String,
            default: ''
        },
        placeholder: {
            type: String,
            default: '请选择'
        },
        keyName: {
            type: String,
            default: ''
        },
        clearable: {
            type: Boolean,
            default: true
        }
    },
    model: {
        prop: 'value',
        event: 'setValue'
    },
    data() {
        return {
            dictItems: []
        }
    },
    computed: {
        selValue: {
            get() {
                return this.value
            },
            set(val) {
                let name = this.handleTrans(val)
                this.$emit('setValue', val)
                this.$emit('update:statusName', name)
            }
        }
    },
    created () {
        this.handeFetchDict()
    },
    methods: {
        // 获取字典
        handeFetchDict () {
            if (!this.keyName) {
                return
            }
            let params = {type: this.keyName}
            this.$http.request('dict_list', params, false).then(({data}) => {
                if (data) {
                    this.dictItems = data
                } else {
                    this.$message.error('获取字典失败')
                }
            })
        },
        // 字典翻译
        handleTrans (itemValue) {
            let item = this.dictItems.find(val => { return val.code == itemValue })
            return item ? item.value : ''
        },
        handleChange(val) {
            this.$emit('change', val)
        }
    }
}
</script>
<style lang="scss" scoped>
    
</style>
