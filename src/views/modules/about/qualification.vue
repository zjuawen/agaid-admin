<template>
    <div class="mod-articles-new">
        <el-row :gutter="20">
            <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()" label-width="60px">
                <el-col v-for="(item, index) in dataForm.qualification" :span="6">
                    <el-card class="wl-margin-bottom-sm" label="公司资质">
                        <div slot="header" class="clearfix">
                            <span>公司资质-{{index+1}}</span>
                            <i v-if="dataForm.qualification.length>1" class="pull-right el-icon-delete-solid text-20 pointer" @click="handleDeleteItem(index)"></i>
                        </div>
                        <el-form-item label="标题" class="wl-margin-bottom-xs">
                            <el-input v-model="item.name" placeholder="标题"></el-input>
                        </el-form-item>
                        <el-form-item label="排序" class="wl-margin-bottom-xs">
                            <el-input v-model="item.sort" type="number" placeholder="排序"></el-input>
                        </el-form-item>
                        <el-form-item class="wl-margin-bottom-0">
                            <template slot="label">
                                <span><span class="color-danger">*</span>图片</span>
                            </template>
                            <el-upload
                                class="uploader text-center"
                                name="files"
                                :action="uploadAction"
                                :headers="uploadHeader"
                                :show-file-list="false"
                                :on-preview="handlePreview"
                                :on-success="handleUploadCallback">
                                <img v-if="item.thumb&&item.thumb.id" :src="baseUrl+item.thumb.url" class="w-full" style="object-fit: contain;height: 198px;" :data-idx="index" @click="handleSetCached">
                                <i v-else class="el-icon-plus text-50 color-gray box-center" :data-idx="index" @click="handleSetCached"></i>
                            </el-upload>
                        </el-form-item>
                    </el-card>
                </el-col>
                <el-col :span="6">
                    <el-card class="wl-margin-bottom-sm wl-padding-bottom-sm" style="margin-top: 100px;">
                        <div class="text-center wl-margin-top-lg">
                            <div><i class="el-icon-circle-plus-outline text-30 color-gray pointer" @click="handleAddItem"></i></div>
                            <div class="wl-margin-top-sm">新增</div>
                        </div>
                    </el-card>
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
            dataForm: {
                company: '',
                organization: '',
                qualification: [{
                    name: '',
                    thumb: null,
                    sort: 0,
                    __component: "sections.qualification"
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
            this.$http.request('about', {}, false, true).then(({data}) => {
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
                this.$set(this.dataForm.qualification[this.cachedIndex], 'thumb', file)
            }
        },
        // 图片预览
        handlePreview() {
            this.$refs.previewEl.$el.firstChild.click()
        },
        handleAddItem() {
            this.dataForm.qualification.push({
                name: '',
                thumb: null,
                sort: 0,
                __component: "sections.qualification"
            })
        },
        handleDeleteItem(idx) {
            this.dataForm.medias.splice(idx, 1)
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    let isErr = false
                    submitData.qualification.forEach((v, k) => {
                        if (!isErr && (!v.thumb || !v.thumb.id)) {
                            this.$message.error('公司资质-'+(k+1)+'图片不能为空')
                            isErr = true
                        }
                    })
                    if (isErr) {
                        return
                    }
                    delete submitData['author']
                    submitData.qualification.forEach(v => {
                        v.sort = (+v.sort||0)
                    })
                    this.$http.request('about_save', submitData, false, true).then(({data}) => {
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
