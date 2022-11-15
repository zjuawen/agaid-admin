<template>
  	<div class="mod-oss">
		<el-form :inline="true" :model="queryParams">
			<el-form-item>
                <el-select v-model="queryParams.mime" placeholder="类型" clearable>
				    <el-option label="image" value="image"></el-option>
				    <el-option label="video" value="video"></el-option>
				    <el-option label="file" value="file"></el-option>
				 </el-select>
            </el-form-item>
			<el-form-item>
                <el-button @click="handleFetchImage(true)" :loading="dataListLoading">查询</el-button>
				<el-button type="primary" @click="uploadHandle()">上传文件</el-button>
				<el-button type="danger" @click="deleteHandle()" :disabled="checkList.length <= 0">批量删除</el-button>
			</el-form-item>
		</el-form>
  		<el-checkbox-group v-model="checkList">
			<el-row :gutter="20">
				<el-col :span="4" v-for="item in dataList">
					<div class="sel-img-item">
						<div class="relative">
							<img v-if="item.mime.indexOf('image') > -1" class="sel-img-img pointer" :src="attachmentPath+item.id" @click="handleSelect(item)" />
							<div v-else-if="item.mime.indexOf('video') > -1" class="sel-img-img relative sel-img-noview pointer">
								<video style="width: 100%;height: 100%;" :src="attachmentPath+item.id" controls="controls">your browser does not support the video tag</video>
							</div>
							<div v-else class="sel-img-img relative sel-img-noview pointer" @click="handleSelect(item)">
								<span class="box-center no-desc">无可用预览</span>
							</div>
							<el-checkbox class="sel-img-check" :label="item.id" :value="item.id"></el-checkbox>
						</div>
						<div style="height: 42px;overflow: hidden;">
							<div class="flex flexx-ai-center">
								<span class="flex-main sel-img-title text-ellipsis">{{item.name}}</span><span class="sel-img-tag">{{item.typeCn}}</span>
							</div>
							<div class="sel-img-desc text-ellipsis">
								{{item.extCn}} — 
								<span v-if="item.width||item.height">{{item.width||''}}×{{item.height||''}} — </span>
								{{item.size}}KB
							</div>
						</div>
					</div>
				</el-col>
			</el-row>
		</el-checkbox-group>
		<div v-if="isEmpty" class="color-gray text-center wl-padding-xl">
			还没有媒体信息~
		</div>
        <el-pagination
        	v-else
            @size-change="sizeChangeHandle"
            @current-change="currentChangeHandle"
            :current-page="queryParams.page"
            :page-sizes="[18]"
            :page-size="queryParams.size"
            :total="totalPage"
            layout="total, prev, pager, next, jumper">
        </el-pagination>
		<!-- 弹窗, 云存储配置 -->
		<config v-if="configVisible" ref="config"></config>
		<!-- 弹窗, 上传文件 -->
		<upload v-if="uploadVisible" ref="upload" @refreshDataList="handleFetchImage(true)"></upload>
  	</div>
</template>

<script>
import Config from './oss-config'
import Upload from './oss-upload'
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
	data () {
	  return {
		checkList: [],
		checkListItems: [],
		dataList: [],
		totalPage: 0,
		queryParams: {
            page: 1,
            size: 18,
            mime: ''
		},
		dataListLoading: false,
		configVisible: false,
		uploadVisible: false
	  }
	},
	components: {
	  	Config,
	  	Upload
	},
	computed: {
        isEmpty() {
            return (!this.dataListLoading&&(!this.dataList || this.dataList.length==0))
        },
	},
	activated () {
	  	this.handleFetchImage()
	},
	methods: {
	  	handleFetchImage(isReload) {
            if (isReload) {
                this.queryParams.page = 1
            }
            this.dataListLoading = true
			let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, caption: 'webadmin', _sort: 'updated_at:DESC' }
			if (this.queryParams.mime) {
				params['mime_contains'] = this.queryParams.mime
			}
		  	this.$http.request('upload_files', params, false, true).then(({data}) => {
			  	if (data) {
					data.forEach(v => {
					  	v.typeCn = (v.mime.split('/')[0] || '').toUpperCase()
					  	v.extCn = (v.mime.split('/')[1] || '').toUpperCase()
					  	if (!v.url.startsWith('http') && !v.url.startsWith('https')) {
					  		v.url = this.baseUrl + v.url
					  	}
					})
					this.dataList = data
			  	} else {
				  	this.dataList = []
			  	}
		  	}).finally(() => {
		  		setTimeout(() => {
		  			this.$set(this, 'dataListLoading', false)
		  		}, 1000)
		  	})
		  	this.fetchCount(params)
	  	},
	  	fetchCount(params) {
			delete params['_start']
			delete params['_limit']
			this.$http.request('upload_files_count', params, false, true).then(({data}) => {
				this.totalPage = (+data||0)
			}).catch(() => {
				this.totalPage = 0
			})
	  	},
	  	// 每页数
        sizeChangeHandle (val) {
            this.queryParams.size = val
            this.handleFetchImage(true)
        },
        // 当前页
        currentChangeHandle (val) {
            this.queryParams.page = val
            this.handleFetchImage()
        },
        handleSelect(item) {
        	let idx = this.checkList.findIndex(v => { return v == item.id})
        	if (idx > -1) {
        		this.checkList.splice(idx, 1)
        		this.checkListItems.splice(idx, 1)
        	} else {
        		this.checkList.push(item.id)
        		this.checkListItems.push(item)
        	}
        },
		// 云存储配置
		configHandle () {
			this.configVisible = true
			this.$nextTick(() => {
			  	this.$refs.config.init()
			})
		},
		// 上传文件
		uploadHandle () {
			this.uploadVisible = true
			this.$nextTick(() => {
			  	this.$refs.upload.init()
			})
		},
		// 删除
		deleteHandle () {
			var ids = this.checkList
			let last = ids.length - 1
			this.$confirm(`确定要删除吗?`, '提示', {
				confirmButtonText: '确定',
				cancelButtonText: '取消',
				type: 'warning'
			}).then(() => {
				ids.forEach((id, k) => {
					this.$http.request(['upload_files_delete', id], {}, false, true).then(({data}) => {
						if (k == last) {
							this.$message.success('删除成功')
                        	this.handleFetchImage()
						}
					})
				})
			}).catch(() => {})
		}
	}
}
</script>

<style lang="scss" scoped>
	.sel-img-item {
		margin-bottom: 20px;
		&>.relative {
			background-color: rgb(51, 55, 64);
		}
		.sel-img-img {
			width: 100%;
			height: 140px;
			object-fit: contain;
		}
		.sel-img-check {
			position: absolute;
			bottom: 0;
			left: 10px;
		}
		.sel-img-title {
			color: rgb(51, 55, 64);
		    font-size: 13px;
		    font-weight: 600;
		    line-height: normal;
		    margin-top: 6px;
		    margin-bottom: 4px;
		    margin-top: 4px;
		    margin-right: 5px;
		}
		.sel-img-tag {
			padding: 0px 5px;
		    margin-top: 6px;
		    height: 14px;
		    background-color: rgb(242, 243, 244);
		    border-radius: 2px;
		    line-height: normal;
		    color: rgb(158, 167, 184);
		    font-size: 11px;
		    font-weight: 600;
		}
		.sel-img-desc {
			margin: 0px;
		    line-height: normal;
		    color: rgb(158, 167, 184);
		    font-size: 11px;
		    font-weight: 400;
		    text-transform: none;
		    white-space: nowrap;
		    overflow: hidden;
		    text-overflow: ellipsis;
		    margin-top: 4px;
		}
		.sel-img-noview {
			background-color: rgb(51, 55, 64);
			.no-desc {
				font-size: 11px;
				color: rgb(158, 167, 184);		
			}
		}
	}
</style>
