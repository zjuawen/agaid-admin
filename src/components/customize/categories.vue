<template>
    <span>
        <el-popover
            ref="categoriesPopover"
            placement="bottom-start"
            v-model="isShow"
            trigger="click">
            <el-tree
                style="height: 40vh;"
                class="w-260 flow-y-auto scrollbar"
                :data="categoryTree"
                :props="defaultProps"
                node-key="menuId"
                ref="menuListTree"
                @current-change="handleChangeNode"
                :highlight-current="true">
            </el-tree>
        </el-popover>
        <el-input :value="currentName" v-popover:categoriesPopover :readonly="isReadonly" :placeholder="placeholder" clearable @clear="handleClear" @focus="isReadonly=true" @blur="isReadonly=false" />
    </span>
</template>

<script>
import { treeDataTranslate } from '@/utils'
export default {
    name: 'categories',
    props: {
        type: {
            type: String,
            default: '1'
        },
        value: {
            type: String,
            default: ''
        },
        placeholder: {
            type: String,
            default: '请选择分类'
        }
    },
    model: {
        prop: 'value',
        event: 'setValue'
    },
    data() {
        return {
            isShow: false,
            isReadonly: false,
            treeLoading: false,
            categoryList: [],
            categoryTree: [],
            defaultProps: {
                children: 'children',
                label: 'name'
            },
        }
    },
    watch: {
        type (newValue, oldValue) {
            this.fetchCategoriesList()
    　　}
    },
    computed: {
        selValue: {
            get() {
                return this.value + ''
            },
            set(val) {
                this.$emit('setValue', (val + ''))
            }
        },
        currentName() {
            let name = ''
            if (this.value) {
                let cate = this.categoryList.find(item => {return item.id == this.value})
                name = cate ? cate.name : ''
            }
            return name
        }
    },
    created () {
        this.fetchCategoriesList()
    },
    methods: {
        // 获取机构列表
        fetchCategoriesList() {
            if (!this.type) {
                this.categoryList = []
                this.categoryTree = []
                return
            }
            this.treeLoading = true
            this.$http.request('category_list', {type: this.type}, false, true).then(({data}) => {
                if (data && data.length > 0) {
                    data.forEach(v => {
                        v.parentId = (v.parent&&v.parent.id) ? v.parent.id : 0
                    })
                    this.categoryList = data
                    this.categoryTree = treeDataTranslate(data)
                } else {
                    this.categoryList = []
                    this.categoryTree = []
                    this.$message.error(data.msg)
                }
            }).finally(() => {
                this.$set(this, 'treeLoading', false)
            })
        },
        handleChange(val) {
            let cate = this.categoryList.find(item => {return item.id == val})
            this.$emit('change', cate)
        },
        handleChangeNode(node, isChecked, children) {
            this.selValue = node.id
            this.$emit('change', node)
            this.isShow = false
        },
        handleClear() {
            this.selValue = ''
            this.$emit('change', null)
        }
    }
}
</script>
<style lang="scss" scoped>
    
</style>
