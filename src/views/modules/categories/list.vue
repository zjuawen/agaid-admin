<template>
    <div class="mod-user">
        <el-form :inline="true" :model="queryParams" @keyup.enter.native="handleFetchList">
            <el-form-item>
                <el-input v-model="queryParams.name" placeholder="品种名称" clearable></el-input>
            </el-form-item>
            <el-form-item label="创建时间" class="wl-margin-bottom-xs">
                <el-date-picker
                    v-model="queryParams.startTime"
                    type="datetime"
                    align="center"
                    value-format="yyyy-MM-dd HH:mm:ss"
                    placeholder="开始时间">
                </el-date-picker>
            </el-form-item>
            <el-form-item label="-" class="wl-margin-bottom-xs">
                <el-date-picker
                    v-model="queryParams.endTime"
                    type="datetime"
                    align="center"
                    value-format="yyyy-MM-dd HH:mm:ss"
                    placeholder="结束时间">
                </el-date-picker>
            </el-form-item>
            <el-form-item>
                <el-button @click="handleFetchList">查询</el-button>
                <el-button v-if="isAuth('category:edit')" type="primary" @click="addOrUpdateHandle(null)">新增</el-button>
            </el-form-item>
        </el-form>
        <el-table
            v-loading="dataListLoading"
            border
            row-key="id"
            :data="dataTree"
            :tree-props="{children: 'children', hasChildren: 'hasChildren'}">
            style="width: 100%;">
            <el-table-column prop="name" header-align="left" align="left" label="分类名" :show-overflow-tooltip="true" />
            <el-table-column prop="thumb" header-align="center" align="center" label="缩略图">
                <template slot-scope="scope">
                    <!-- scope.row.thumb.url -->
                    <el-image 
                        v-if="scope.row.thumb&&scope.row.thumb.id"
                        class="box-round"
                        style="width: 50px; height: 50px"
                        fit="cover"
                        :src="attachmentPath + scope.row.thumb.id" 
                        :preview-src-list="[attachmentPath + scope.row.thumb.id]" />
                    <span v-else>无</span>
                </template>
            </el-table-column>
            <el-table-column header-align="center" align="center" label="父分类">
                <template slot-scope="scope">
                    <span v-if="scope.row.parent">{{scope.row.parent.name}}</span>
                    <span v-else>-</span>
                </template>
            </el-table-column>
            <el-table-column prop="sort" align="center" label="排序" />
            <el-table-column header-align="center" align="center" label="创建时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.created_at)}}
                </template>
            </el-table-column>
            <el-table-column fixed="right" header-align="center" align="center" width="180" label="操作">
                <template slot-scope="scope">
                    <el-button v-if="isAuth('category:edit')" type="text" size="small" @click="addOrUpdateHandle(scope.row.id)">修改</el-button>
                    <el-button v-if="isAuth('category:edit')" type="text" size="small" class="color-danger" @click="deleteHandle(scope.row)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <!-- 弹窗, 新增 / 修改 -->
        <add-or-update v-if="addOrUpdateVisible" ref="addOrUpdate" @refreshDataList="handleFetchList"></add-or-update>
    </div>
</template>

<script>
import AddOrUpdate from './add-or-update'
import { base } from '@/mixins/base'
import { treeDataTranslate } from '@/utils'
export default {
    mixins: [ base ],
    components: {},
    data () {
        return {
            addOrUpdateVisible: false,
            queryParams: {
                name: '',
                startTime: '',
                endTime: ''
            },
            dataTree: [],
            dataList: [],
            dataListLoading: false,
            dataForm: {
                type: 1,
                thumb: {}
            },
            dataRule: {}
        }
    },
    components: {
        AddOrUpdate
    },
    computed: {
        userId: {
            get () { return this.$store.state.user.id }
        }
    },
    created() {
    },
    activated () {
        this.handleFetchList()
    },
    methods: {
        // 获取数据列表
        handleFetchList () {
            let params = { type: 1, _sort: 'sort:ASC' }
            if (this.queryParams.name) {
                params['name_contains'] = this.queryParams.name
            }
            if (this.queryParams.startTime && this.queryParams.endTime && this.queryParams.startTime >= this.queryParams.endTime) {
                this.$message.error('开始时间应小于结束时间')
                return
            }
            if (this.queryParams.startTime) {
                params['created_at_gte'] = this.queryParams.startTime
            }
            if (this.queryParams.endTime) {
                params['created_at_lte'] = this.queryParams.endTime
            }
            this.$http.request('category_list', params, false, true).then(({data}) => {
                if (data && data.length > 0) {                    
                    data.forEach(v => {
                        v.parentId = (v.parent&&v.parent.id) ? v.parent.id : 0
                    })
                    this.dataList = data || []
                    this.dataTree = treeDataTranslate(data)
                } else {
                    this.dataList = []
                }
            })
        },
        // 新增 / 修改
        addOrUpdateHandle (id) {
            this.addOrUpdateVisible = true
            this.$nextTick(() => {
                this.$refs.addOrUpdate.init(id)
            })
        },
        // 删除
        deleteHandle (row) {
            let cur = this.dataList.find(v =>  { return v.id == row.id})
            if (cur && cur.children && cur.children.length > 0) {
                this.$message.error('该分类含有子分类，不允许删除')
                return
            }
            this.$confirm(`确定要删除分类【${row.name}】吗?`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.$http.request(['category_delete', row.id], {}, false, true).then(({data}) => {
                    if (data && data.id) {
                        this.$message.success('删除成功')
                        this.handleFetchList()
                    } else {
                        this.$message.error(data.msg)
                    }
                })
            }).catch(() => {})
        }
    }
}
</script>
