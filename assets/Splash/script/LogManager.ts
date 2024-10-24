import { error, log } from "cc";

export default class LogManager{
    private static mLogManager: LogManager = null;
    private constructor(){}

    static getInstance(): LogManager{
        if(!this.mLogManager){
            this.mLogManager = new LogManager();
        }
        return this.mLogManager;
    }

    log(cls: any, msg){
        let className = cls;
        if (cls.constructor) {
            className = cls.constructor.name;
        }
        log(`info: ${className}-${msg}`);
    }

    error(cls: any, msg:string|number){
        let className = cls;
        if (cls.constructor){
            className = cls.constructor.name;
        }
        error(`error: ${className}-${msg}`);
    }
}