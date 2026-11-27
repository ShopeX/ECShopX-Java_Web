/**
 * 搜索热词前台接口（qq.md §5）。Web 必须传 channel=pc。
 */

export class SearchHotwordApiClient {
  private get http() {
    return useNuxtApp().$api
  }

  getHotwords(params: { channel: 'pc' | 'mobile' }) {
    return this.http('/wxapp/goods/hotwords', {
      method: 'GET',
      query: { channel: params.channel },
    })
  }
}

export const searchHotwordApiClient = new SearchHotwordApiClient()
