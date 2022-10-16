<template>
    <div class="mod-articles-new">
        <!-- @keyup.enter.native=""  -->
        <el-form :model="dataForm" :rules="dataRule" ref="dataForm" label-width="80px">
            <el-card class="wl-margin-bottom-sm wl-padding-bottom-sm" label="公司">
                <el-table
                    :data="dataForm.company"
                    border
                    v-loading="dataListLoading"
                    style="width: 100%;">
                    <el-table-column
                        type="index"
                        align="center"
                        width="50">
                    </el-table-column>
                    <el-table-column
                        align="center"
                        width="120"
                        label="所在省份">
                        <template slot-scope="scope">
                            <SelectStatus v-model="scope.row.province" keyName="company_province" placeholder="所在省份"></SelectStatus>
                        </template>
                    </el-table-column>
                    <el-table-column
                        align="center"
                        width="300"
                        label="公司名称">
                        <template slot-scope="scope">
                            <el-input v-model="scope.row.name" placeholder="公司名称"></el-input>
                        </template>
                    </el-table-column>
                    <el-table-column
                        align="center"
                        width="200"
                        label="公司电话">
                        <template slot-scope="scope">
                            <el-input v-model="scope.row.phone" placeholder="公司电话"></el-input>
                        </template>
                    </el-table-column>
                    <el-table-column
                        align="center"
                        label="公司地址">
                        <template slot-scope="scope">
                            <el-input type="textarea" v-model="scope.row.address" placeholder="公司地址"></el-input>
                        </template>
                    </el-table-column>
                    <el-table-column
                        align="center"
                        width="160"
                        label="经度">
                        <template slot-scope="scope">
                            <el-input v-model="scope.row.lng" placeholder="公司地址经度"></el-input>
                        </template>
                    </el-table-column>
                    <el-table-column
                        align="center"
                        width="160"
                        label="纬度">
                        <template slot-scope="scope">
                            <el-input v-model="scope.row.lat" placeholder="公司地址纬度"></el-input>
                        </template>
                    </el-table-column>
                    <el-table-column
                        align="center"
                        width="100"
                        label="排序">
                        <template slot-scope="scope">
                            <el-input v-model="scope.row.sort" type="number" placeholder="排序"></el-input>
                        </template>
                    </el-table-column>
                    <el-table-column
                        fixed="right"
                        header-align="center"
                        align="center"
                        width="100"
                        label="操作">
                        <template slot-scope="scope">
                            <el-button v-if="dataForm.company.length>1" type="text" size="small" class="color-danger" @click="deleteHandle(scope.row.id)">删除</el-button>
                        </template>
                    </el-table-column>
                </el-table>
                <div class="flex flex-ai-center flex-jc-center text-center wl-margin-top-lg">
                    <i class="el-icon-circle-plus-outline wl-margin-right-lg text-30 color-gray pointer" @click="handleAddItem"></i>
                    <el-button type="success" @click="dataFormSubmit">保存</el-button>
                </div>
            </el-card>
        </el-form>
    </div>
</template>

<script>
import { getUUID, treeDataTranslate } from '@/utils'
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    inject: [ 'tabsCloseCurrentHandle' ],
    components: {  },
    data () {
        return {
            cachedIndex: null,
            dataListLoading: false,
            dataForm: {
                company: [{
                    name: '',
                    address: '',
                    phone: '',
                    lng: '',
                    lat: '',
                    province: null,
                    sort: 0,
                    __component: "sections.company"
                }]
            },
            dataRule: {
            }
        }
    },
    created () {
    },
    activated () {
        this.handleInit()
    },
    mounted () {
    },
    methods: {
        // 获取详情
        handleInit (id) {
            this.$http.request('contact', {}, false, true).then(({data}) => {
                if (data) {
                    this.dataForm = data
                }
            }).catch((e) => {
                console.log(e)
            })
        },
        handleSetCached(e) {
            this.cachedIndex = e.currentTarget.dataset.idx
        },
        // 图片预览
        handlePreview() {
            this.$refs.previewEl.$el.firstChild.click()
        },
        handleAddItem() {
            this.dataForm.company.push({
                name: '',
                address: '',
                phone: '',
                lng: '',
                lat: '',
                province: null,
                sort: 0,
                __component: "sections.company"
            })
        },
        handleDeleteItem(idx) {
            this.dataForm.company.splice(idx, 1)
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    delete submitData['author']
                    submitData.company.forEach(v => {
                        v.sort = (+v.sort||0)
                    })
                    this.$http.request('contact_save', submitData, false, true).then(({data}) => {
                        if (data && data.id) {
                            this.$message.success('保存成功')
                        } else {
                            this.$message.error(data.msg)
                        }
                    })
                }
            })
        }
    }
}
</script>
