<template>
    <el-drawer :title="config.title" :visible.sync="isShow" direction="rtl" :size="drawerSize" @opened="handleOpen">
        <div class="wl-padding-horizontal-xs">
            <el-form ref="searchViewer"  :inline="true" size="small" @submit.native.prevent>
                <el-form-item v-for="item in config.queryConfig">
                    <SelectOrgan v-if="item.type=='organ'" type="name" v-model="query[item.key]" placeholder="部门"></SelectOrgan>
                    <el-input v-else v-model="query[item.key]" :placeholder="item.title" clearable @keyup.enter.native="fetchList(true)"></el-input>
                </el-form-item>
                <el-form-item v-if="config.queryConfig && config.queryConfig.length>0">
                    <el-button type="primary" @click="fetchList(true)">查询</el-button>
                </el-form-item>
            </el-form>
            <div ref="tableViewer" class="flex-main">
                <el-table 
                    :height="tableHeight"
                    class="wl-full"
                    border
                    :data="itemList">
                    <el-table-column v-for="col in config.tableColumn" :prop="col.prop" :label="col.label" :align="col.align||'center'" :width="col.width" />
                    <el-table-column label="操作" align="center" width="80">
                        <template slot-scope="scope">
                            <el-button type="text" size="mini" @click="handleSelected(scope.row)"><i class="el-icon-plus"></i>&nbsp;选择</el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </div>
            <div ref="pageViewer" class="flex flex-ai-center wl-margin-bottom-lg">
                <div class="flex flex-ai-center">
                    <el-pagination
                        class="flex-main text-left"
                        @size-change="handleSizeChangeHandle"
                        @current-change="handleCurrentChangeHandle"
                        :page-sizes="[10, 20, 50, 100]"
                        :current-page="query.page"
                        :page-size="query.limit"
                        :total="totalPage"
                        layout="total, sizes, prev, pager, next">
                    </el-pagination>
                </div>
            </div>
        </div>
    </el-drawer>
</template>

<script>
export default {
    name: 'select-single',
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        config: {
            type: Object,
            default: () => {
                return {
                    title: '',
                    url: '',
                    queryConfig: [],
                    tableColumn: []
                }
            }
        }

    },
    data() {
        return {
            show: false,
            tableHeight: '100%',
            totalPage: 0,
            query: {
                page: 1,
                limit: 10
            },
            itemList: []
        }
    },
    computed: {
        isShow: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        },
        drawerSize: {
            get() {
                return this.config.size || '50%'
            }
        }
    },
    created () {
        if (this.config.queryConfig && this.config.queryConfig.length > 0) {
            this.config.queryConfig.forEach(val => {
                this.$set(this.query, val.key, '')
            })
        }
        this.fetchList(true)
    },
    methods: {
        // 列表查询
        fetchList(isReload) {
            if (isReload) {
                this.query.page = 1
            }
            this.$http.request(this.config.url, this.query, false, true).then(({data}) => {
                if (data && data.code === 0) {
                    this.itemList = data.page.list
                    this.totalPage = data.page.totalCount
                } else {
                    this.itemList = []
                    this.totalPage = 1
                    this.$message.error(data.msg)
                }
            })
        },        
        // 每页数
        handleSizeChangeHandle (val) {
            this.query.limit = val
            this.query.page = 1
            this.fetchList()
        },
        // 当前页
        handleCurrentChangeHandle (val) {
            this.query.page = val
            this.fetchList()
        },
        // 选择
        handleSelected(item) {
            this.$emit('select', item)
            this.isShow = false
        },
        handleOpen() {
            let header = document.getElementById('el-drawer__title').offsetHeight
            let search = this.$refs.searchViewer.$el.offsetHeight
            let pagev = this.$refs.pageViewer.offsetHeight
            this.tableHeight = window.innerHeight - header - search - pagev - 32 - 50
        },
    }
}
</script>
<style lang="scss" scoped>
    
</style>
