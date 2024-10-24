import { Label, Mask, Sprite, Node, Tween, tween, UITransform, v2 } from "cc";

export default class CustomTools{
	private static m_progressActions: { [targetId: string]: Tween<{num: number}>} = {};
	static updateLabelNum(label: Label, baseNum: number, finalNum: number, time: number=2, isShort: boolean = false, ext:string = "", length?: number){
		const targetId: string = label.node.uuid;
		let action = this.m_progressActions[targetId];
		if (action){
			action.stop();
		}
		if(baseNum>=finalNum){
			// if (isShort) {
			// 	label.string = ext + this.bigNumber2Short(Math.floor(finalNum), 2, length);
			// } else {
			// 	label.string = ext+this.bigNumber2Str(Math.floor(finalNum));
			// }
			label.string = ext + this.bigNumber2Str(this.toDecimal(finalNum, 2));
			this.m_progressActions[targetId] = null;
			delete this.m_progressActions[targetId];
			return;
		}
		if (finalNum == 0) {
			label.string = ext+"0";
			this.m_progressActions[targetId] = null;
			delete this.m_progressActions[targetId];
			return;
		}
		const obj = {
			num: baseNum
		};
		action = tween(obj).to(time, { num: finalNum }, {
			onStart: () => {
				// if (isShort) {
				// 	label.string = ext +this.bigNumber2Short(Math.floor(baseNum), 2, length);
				// } else {
				// 	label.string = ext +this.bigNumber2Str(Math.floor(baseNum));
				// }
				label.string = ext + this.bigNumber2Str(this.toDecimal(baseNum, 2));
			},
			progress: (start: number, end: number, current: number, ratio: number) => {
				const offset = start + (end - start) * ratio;
				// if(isShort){
				// 	label.string = ext + this.bigNumber2Short(Math.floor(offset), 2, length);
				// } else {
				// 	label.string = ext +this.bigNumber2Str(Math.floor(offset));
				// }
				label.string = ext + this.bigNumber2Str(this.toDecimal(offset, 2));
				return offset;
			},
			onComplete: () => {
				// if (isShort) {
				// 	label.string = ext + this.bigNumber2Short(Math.floor(finalNum), 2, length);
				// } else {
				// 	label.string = ext +this.bigNumber2Str(Math.floor(finalNum));
				// }
				label.string = ext + this.bigNumber2Str(this.toDecimal(finalNum, 2));
				this.m_progressActions[targetId] = null;
				delete this.m_progressActions[targetId];
			}
		});
		this.m_progressActions[targetId] = action;
		action.start();
	}

	static updatePercent(bar: UITransform, baseNum: number, finalNum: number, totalLength: number, time: number=0.4){
		const targetId: string = bar.uuid;
		let action = this.m_progressActions[targetId];
		if (action) {
			action.stop();
		}

		const tempFinal = finalNum;
		if (baseNum > finalNum) {
			finalNum = 1;
		}
		const obj = {
			num: baseNum
		};
		action = tween(obj).to(time, { num: finalNum }, {
			onStart: () => {
				bar.width = baseNum * totalLength;
			},
			progress: (start: number, end: number, current: number, ratio: number) => {
				const offset = start + (end - start) * ratio;
				bar.width = offset * totalLength;
				return offset;
			},
			onComplete: () => {
				bar.width = finalNum * totalLength;
				this.m_progressActions[targetId] = null;
				delete this.m_progressActions[targetId];
				if (tempFinal < baseNum) {
					CustomTools.updatePercent(bar, 0, tempFinal, totalLength);
				}
			}
		});
		this.m_progressActions[targetId] = action;
		action.start();
	}

	//解决小数点精度不准确出现多位小数的问题
	static toDecimal(x: number, length: number = 2): number {
		let val: number = Number(x);
		if (!isNaN(x)) {
			let valStr: string = val.toFixed(length);
			return Number(valStr);
		}
		return val;
	}

	static bigNumber2Str(num: number): string{
		let resultArr: string[] = [];
		const numList = num.toString().split(".");
		let numStr = numList[0];
		const count: number = numStr.length;
		for (let i = count - 1,j=1; i >= 0; i--,j++) {
			resultArr.unshift(numStr[i]);
			if (j % 3 == 0){
				resultArr.unshift(",");
			}
		}
		if(resultArr[0] == ","){
			resultArr.shift();
		}
		let resultStr = resultArr.join("");
		if (numList[1]){
			resultStr += ("."+numList[1]);
		}
		return resultStr;
	}

	private static NUMBER_UNIT: string[] = ["K", "M", "B", "T", "E"];
	static bigNumber2Short(num: number, fixed: number=2, numLen?: number): string{
		if (num<1000){
			return num.toString();
		}
		!numLen && (numLen = 0);
		const length = num.toString().length;
		if(numLen == 0){
			let index = -1;
			if (length % 3 == 0) {
				index = length / 3 - 1;
			} else {
				index = Math.floor(length / 3);
			}
			const numStr = (num / Math.pow(1000, index)).toFixed(fixed) + this.NUMBER_UNIT[index - 1];
			return numStr;
		}

		if (length <= numLen) {
			return CustomTools.bigNumber2Str(num);
		}

		numLen = (length - numLen) % 3 == 0 ? numLen : numLen - (length - numLen) % 3;
		let numStr: string = num.toString().substr(0, numLen-1);
		const index = Math.floor((length - numLen) / 3);
		numStr = CustomTools.bigNumber2Str(Number(numStr));
		numStr += this.NUMBER_UNIT[index];

		return numStr;
	}

	static subStringShow(oldStr: string, length: number): string{
		if (oldStr.length<=length){
			return oldStr;
		}
		let newStr = oldStr.substr(0, length);
		newStr += "...";
		return newStr;
	}

	static randomInt(startNum: number, endNum: number): number{
		return Math.floor(Math.random() * (endNum - startNum + 1) + startNum);
	}

	/**
	 * 数字前面自动补0
	 */
	static PrefixInteger(num, length) {
		return (Array(length).join('0') + num).slice(-length);
	}

	static secondFormat(second: number): string{
		let hour = Math.floor(second/3600);
		const day = Math.floor(hour/24);
		if(day>0){
			hour -= day*24;
		}
		const min = Math.floor((second-hour*3600)/60);
		const sec = (second - hour * 3600-min*60);
		let str = `${CustomTools.PrefixInteger(hour, 2)}:${CustomTools.PrefixInteger(min, 2)}:${CustomTools.PrefixInteger(sec, 2)}`;
		if(day>0){
			str = `${day}D ${str}`;
		}
		return str;
	}


	static compareVersion(ver1: string, ver2: string): boolean{
		const tempVer1 = ver1.split(".");
		const tempVer2 = ver2.split(".");
		for (let i = 0; i < tempVer1.length; ++i) {
			const v1 = parseInt(tempVer1[i]);
			const v2 = parseInt(tempVer2[i]);
			if (v1 === v2) {
				continue;
			} else {
				return v2 - v1 > 0;
			}
		}

		if (tempVer2.length > tempVer1.length) {
			return true;
		} else {
			return false;
		}
	}

	static isEmail(email: string) {
		let emailPattern = /^[A-Za-z0-9._%-]+@([A-Za-z0-9-]+.)+[A-Za-z]{2,4}$/;
		return emailPattern.test(email);
	}

	static isPhone(phone: string) {
		let phonePattern = /^\d{10,12}$/;
		return phonePattern.test(phone);
	}

	static isAccount(account: string) {
		let accountPattern = /^[0-9]*$/;
		return accountPattern.test(account);
	}

	static copyJsonObj(obj: any): any{
		let neweObj = null;
		try{
			const objStr = JSON.stringify(obj);
			neweObj = JSON.parse(objStr);
		}catch(e){

		}
		return neweObj;
	}

	static getCurrDateStr(): string{
		const date = new Date();
		const year = date.getFullYear();
		const month = date.getMonth();
		const day = date.getDate();
		return `${year}-${month}-${day}`;
	}
}
