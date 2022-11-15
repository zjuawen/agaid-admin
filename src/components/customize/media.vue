<!-- 媒体库 -->
<template>
	<el-dialog :title="'媒体库（'+(type=='single'?'单选':'多选')+'）'" id="mediaSelector" class="files-dialog" :z-index="zIndex" :visible.sync="isShow" width="60%">
		<div slot="title" class="flex flex-ai-center">
			<span class="el-dialog__title">{{'媒体库（'+(type=='single'?'单选':'多选')+'）'}}</span>
			<el-select v-if="!accept" v-model="queryParams.type" class="w-100" size="mini" clearable placeholder="媒体类型" @change="handleFetchImage(true)">
			    <el-option
					v-for="item in typeDict"
					:key="item.value"
					:label="item.name"
					:value="item.value">
			    </el-option>
			 </el-select>
		</div>
		<el-checkbox-group v-model="checkList" v-loading="fileLoading">
			<el-row :gutter="20">
				<el-col :span="6" v-for="file in fileList">
					<div class="sel-img-item">
						<div class="relative">
							<img v-if="file.mime.indexOf('image') > -1" class="sel-img-img pointer" :src="attachmentPath+file.id" @click="handleSelect(file)" />
							<video v-else-if="file.mime.indexOf('video') > -1" class="sel-img-img pointer" :src="attachmentPath+file.id" @click="handleSelect(file)" />
							<div v-else class="sel-img-img relative sel-img-noview pointer" @click="handleSelect(file)">
								<span class="box-center no-desc">无可用预览</span>
							</div>
							<el-checkbox class="sel-img-check" :label="file.id" :value="file.id" @change="handleSetChecked(file, $event)"></el-checkbox>
						</div>
						<div style="height: 45px;overflow: hidden;">
							<div class="flex flexx-ai-center">
								<span class="flex-main sel-img-title text-ellipsis">{{file.name}}</span><span class="sel-img-tag">{{file.typeCn}}</span>
							</div>
							<div class="sel-img-desc text-ellipsis">
								{{file.extCn}} — 
								<span v-if="file.width||file.height">{{file.width||''}}×{{file.height||''}} — </span>
								{{file.size}}KB
							</div>
						</div>
					</div>
				</el-col>
			</el-row>
			<div v-if="isEmpty" class="relative" style="height: 614px;">
				<div class="text-center box-center w-full color-gray text-h4">
					<i class="el-icon-picture-outline text-50"></i>
					<div class="wl-margin-top-sm">~还没有媒体数据</div>
				</div>
			</div>
	        <el-pagination
	            @size-change="sizeChangeHandle"
	            @current-change="currentChangeHandle"
	            :current-page="queryParams.page"
	            :page-sizes="[12]"
	            :page-size="queryParams.size"
	            :total="totalPage"
	            layout="total, prev, pager, next, jumper">
	        </el-pagination>
		</el-checkbox-group>
		<div class="text-right">
			<el-button class="wl-margin-top-xs w-200" size="small" type="success" @click="handleSetImage">确定</el-button>
		</div>
	</el-dialog>
</template>

<script>
	export default {
		components: { },
		props: {
	        visible: {
	            type: Boolean,
	            default: false
	        },
	        type: {
	        	type: String,
	        	default: 'single'
	        },
	        accept: {
	        	type: String,
	        	default: ''
	        },
	        zIndex: {
	        	type: Number,
	        	default: 6001
	        }
		},
		data() {
			return {
				loader: null,
				baseUrl: window.SITE_CONFIG.baseUrl,
      			attachmentPath: window.SITE_CONFIG.attachmentUrl,
				checkList: [],
				checkListItems: [],
				fileList: [],
				fileLoading: false,
				totalPage: 0,
				queryParams: {
	                page: 1,
	                size: 12,
	                type: ''
				},
				typeDict: [
					{ name: '图片', value: 'image' },
					{ name: '视频', value: 'video' },
					{ name: '文件', value: 'file' }
				],
				imageSelector: null,
				imageSelectedCallback: null,
				myValue: this.value
			}
		},
		watch: {
			value(newValue) {
				this.myValue = (newValue == null ? '' : newValue)
			},
			myValue(newValue) {
				if (this.triggerChange) {
					this.$emit('change', newValue)
				} else {
					this.$emit('input', newValue)
				}
			},
		},
	    computed: {
	        isShow: {
	            get() {
	            	if (this.visible) {
	            		this.queryParams.type = this.accept || ''
				        this.$nextTick(() => {
				        	this.showImageSelector()
				        })
	            		
	            	}
	                return this.visible
	            },
	            set(val) {
	                this.$emit('update:visible', val)
	            }
	        },
	        isEmpty() {
	        	return !this.fileLoading && (!this.fileList || this.fileList.length == 0)
	        }
	    },
		mounted() {
		},
	    created () {
	    },
		methods: {
		    showImageSelector(){
		    	// this.loader = this.$loading({
			    //      lock: true,
			    //      target: 'mediaSelector',
			    //      text: 'Loading',
			    //      spinner: 'el-icon-loading',
			    //      background: 'rgba(0, 0, 0, 0.7)'
			    // });
		    	this.handleFetchImage(true)
		    },
			handleFetchImage(isReload) {
				if (isReload) {
					this.queryParams.page = 1
				}
				let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, caption: 'webadmin', _sort: 'updated_at:DESC' }
				if (this.queryParams.type) {
					params['mime_contains'] = this.queryParams.type
				}
				this.fileLoading = true
	            this.$http.request('upload_files', params, false, true).then(({data}) => {
	                if (data) {
	                	data.forEach(v => {
	                		v.typeCn = (v.mime.split('/')[0] || '').toUpperCase()
	                		v.extCn = (v.mime.split('/')[1] || '').toUpperCase()
		                	if (!v.url.startsWith('http') && !v.url.startsWith('https')) {
						  		v.url = this.baseUrl + v.url
						  	}
	                	})
	                    this.fileList = data
	                } else {
	                    this.fileList = []
	                }
	            }).finally(() => {
	            	this.fileLoading = false
	            	// this.loader.close();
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
	        handleSetChecked(item, checked) {
	        	if (checked) {
	        		if (this.type == 'single') {
	        			this.checkList = [item.id]
	        			this.checkListItems = [item]
	        		} else {
						this.checkList.push(item.id)
		        		this.checkListItems.push(item)
	        		}
	        	} else {
	        		if (this.type == 'single') {
	        			this.checkList = []
	        			this.checkListItems = []
	        		} else {
	        			let idx = this.checkList.findIndex(v => { return v == item.id})
			        	if (idx > -1) {
			        		this.checkList.splice(idx, 1)
			        		this.checkListItems.splice(idx, 1)
			        	}
	        		}
	        	}
	        },
	        handleSelect(item) {
	        	let idx = this.checkList.findIndex(v => { return v == item.id})
	        	let checked = idx > -1 ? false : true
	        	this.handleSetChecked(item, checked)
	        },
			handleSetImage() {
				if (this.checkList.length == 0) {
					return
				}
				let result = this.checkListItems
				if (this.type == 'single') {
					result = (this.checkListItems&&this.checkListItems.length>0) ? this.checkListItems[0] : null
				}
	            this.$emit('select', result)
				this.checkList = []
				this.checkListItems = []
				this.isShow = false
			}
		}
	}
</script>

<style lang="scss" scoped>
	.tinymce-editor {
		width: 100%;
		height: 100%;
	}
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

