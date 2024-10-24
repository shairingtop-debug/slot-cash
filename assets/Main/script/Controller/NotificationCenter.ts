export class NotificationCenter {
	private static m_instance:NotificationCenter = null;

	private m_eventList = {};

	private constructor(){};

	public static getInstance(){
		if(!this.m_instance){
			this.m_instance = new NotificationCenter();
		}
		return this.m_instance;
	}

	/**
	 * 注册监听
	 * name 事件名称
	 * cb 回调
	 * target
	 */
	public onEvent(name: string, cb: (sendData: any) => void, target:any){
		if(!this.m_eventList[name]){
			this.m_eventList[name] = [];
		}
		this.m_eventList[name].push({cb:cb, target:target});
	}

	/**
	 * 发送通知
	 * name 事件名称
	 * sendData 需要发送的参数
	 */
	public emitEvent(name:string, sendData:any=null){
		let list = this.m_eventList[name];
		if(!list){
			return;
		}
		for(let i:number=0,count:number=list.length; i<count; i++){
			let element = list[i];
			element && element.cb.call(element.target, sendData);
		}
	}

	/**
	 * 关闭监听
	 * name 事件名称
	 * target
	 */
	public offEvent(name: string, target: any = null){
		if(!target){
			this.m_eventList[name] = null;
			delete this.m_eventList[name];
		} else {
			let list = this.m_eventList[name]; 
			if(!list){
				return;
			}
			for(let i:number=0,count:number=list.length; i<count; i++){
				if(list[i].target === target){
					list[i] = null;
					this.m_eventList[name].splice(i, 1);
					return;
				}
			}
		}
	}

	/**
	 * 清空所有监听
	 */
	public offAllEvent(){
		this.m_eventList = {};
	}
}
