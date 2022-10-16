<template>
    <div class="mod-articles-new">
        <el-row :gutter="20">
            <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()" label-width="80px">
                <el-col :span="12">
                    <el-card class="wl-margin-bottom-sm" label="站点信息">
                        <div slot="header" class="clearfix">
                            站点信息
                        </div>
                        <el-form-item label="站点名称" class="wl-margin-bottom-xs">
                            <el-input v-model="dataForm.site_name" placeholder="站点名称"></el-input>
                        </el-form-item>
                        <el-form-item label="地址" class="wl-margin-bottom-xs">
                            <el-input v-model="dataForm.site_address" placeholder="站点地址"></el-input>
                        </el-form-item>
                        <el-form-item label="电话" class="wl-margin-bottom-xs">
                            <el-input v-model="dataForm.site_phone" placeholder="站点电话"></el-input>
                        </el-form-item>
                        <el-form-item label="Copyright" class="wl-margin-bottom-xs">
                            <el-input v-model="dataForm.site_copyright" type="textarea" placeholder="站点Copyright"></el-input>
                        </el-form-item>
                        <el-form-item class="wl-margin-bottom-0">
                            <template slot="label">
                                <span>Logo</span>
                            </template>
                            <el-upload
                                class="uploader text-center"
                                name="files"
                                :action="uploadAction"
                                :headers="uploadHeader"
                                :show-file-list="false"
                                :on-preview="handlePreview"
                                :on-success="handleUploadCallback">
                                <img v-if="dataForm.site_logo&&dataForm.site_logo.id" :src="baseUrl+dataForm.site_logo.url" style="object-fit: contain;height: 198px;width: 70%;">
                                <i v-else class="el-icon-plus text-50 color-gray box-center"></i>
                            </el-upload>
                        </el-form-item>
                    </el-card>
                </el-col>
                <el-col :span="12">
                    <el-card class="wl-margin-bottom-sm wl-padding-bottom-sm" label="友情链接">
                        <div slot="header" class="clearfix">
                            友情链接
                        </div>
                        <el-table
                            :data="dataForm.links"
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
                                label="名称">
                                <template slot-scope="scope">
                                    <el-input v-model="scope.row.title" placeholder="名称"></el-input>
                                </template>
                            </el-table-column>
                            <el-table-column
                                align="center"
                                label="链接">
                                <template slot-scope="scope">
                                    <el-input v-model="scope.row.url" placeholder="链接"></el-input>
                                </template>
                            </el-table-column>
                            <el-table-column
                                fixed="right"
                                header-align="center"
                                align="center"
                                width="100"
                                label="操作">
                                <template slot-scope="scope">
                                    <el-button type="text" size="small" class="color-danger" @click="deleteHandle(scope.row.id)">删除</el-button>
                                </template>
                            </el-table-column>
                        </el-table>
                        <div class="flex flex-ai-center flex-jc-center text-center wl-margin-top-lg">
                            <i class="el-icon-circle-plus-outline wl-margin-right-lg text-30 color-gray pointer" @click="handleAddItem"></i>
                        </div>
                    </el-card>
                </el-col>
                <el-col :span="24" class="text-center">
                    <el-button type="success" @click="dataFormSubmit">保存</el-button>
                </el-col>
            </el-form>
        </el-row>

        <el-image ref="previewEl" style="z-index: 101;width: 100%; height: 100%;display: none;" :src="dataForm.imagePath"></el-image>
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
                site_name: '',
                site_address: '',
                site_phone: '',
                site_logo: null,
                site_coyright: '',
                links: []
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
            this.$http.request('site_config', {}, false, true).then(({data}) => {
                if (data) {
                    this.dataForm = data
                }
            }).catch((e) => {
                
            })
        },
        handleSetCached(e) {
            this.cachedIndex = e.currentTarget.dataset.idx
        },
        // 上传完成回调
        handleUploadCallback(res, file, fileList) {
            if (res && res.length > 0) {
                let file = res[0]
                this.$set(this.dataForm, 'site_logo', file)
            }
        },
        // 图片预览
        handlePreview() {
            this.$refs.previewEl.$el.firstChild.click()
        },
        handleAddItem() {
            this.dataForm.links.push({
                title: '',
                url: '',
                __component: "sections.links"
            })
        },
        handleDeleteItem(idx) {
            this.dataForm.links.splice(idx, 1)
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    let isErr = false
                    submitData.links.forEach((v, k) => {
                        if (!isErr && !v.title) {
                            this.$message.error('友情链接-'+(k+1)+'名称不能为空')
                            isErr = true
                        }
                    })
                    if (isErr) {
                        return
                    }
                    delete submitData['author']
                    this.$http.request('site_config_save', submitData, false, true).then(({data}) => {
                        if (data && data.id) {
                            this.$message.success('保存成功')
                        } else {
                            this.$message.error(data.msg)
                        }
                    })
                }
            })
        },
        // 取消
        handleCancel() {
            this.tabsCloseCurrentHandle()
        }
    }
}
</script>
