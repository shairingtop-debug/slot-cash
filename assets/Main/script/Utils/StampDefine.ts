export interface STAMP_BOOK_INFO {
	id: number,
	canReward: boolean,					//能否兑换奖励 
	hasNew: boolean,					//是否展示new标签
	currCount: number,					//当前收集到的碎片个数
	rewardCoin: number,
	rewardLp: number,
	items: STAMP_ITEM_INFO[]		//碎片信息数组
}

export interface STAMP_ITEM_INFO {
	id: number,
	name: string,
	star: number,
	color: string,
	lp: number,
	count: number,
	info: string
}

export namespace StampDefine {
	export class StampData {
		static STAMP_BOOK_INFO_LIST = null;
		static USER_LP_NUM: number = 0;
		static IS_SHOW_ALL_STAMPS: boolean = true;
	}
}
