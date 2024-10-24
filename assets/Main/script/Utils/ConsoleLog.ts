import { error, log } from "cc";

export default class ConsoleLog{
	private static m_instance: ConsoleLog = null;
	private constructor(){}

	static getInstance(): ConsoleLog{
		if(!this.m_instance){
			this.m_instance = new ConsoleLog();
		}
		return this.m_instance;
	}

	error(target: any, msg:string|number){
		let className = target;
		if (target.constructor){
			className = target.constructor.name;
		}
		error(`error: ${className}-${msg}`);
	}

	info(target: any, msg){
		let className = target;
		if (target.constructor) {
			className = target.constructor.name;
		}
		log(`info: ${className}-${msg}`);
	}

	flow(target: any, msg) {
		let className = target;
		if (target.constructor) {
			className = target.constructor.name;
		}
		log(`flow: ${className}-${msg}`);
	}
}