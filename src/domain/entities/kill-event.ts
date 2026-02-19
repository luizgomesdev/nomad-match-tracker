export class KillEvent {
    readonly timestamp: Date;
    readonly killer: string;
    readonly victim: string;
    readonly weapon: string;
    readonly isWorldKill: boolean;

    constructor(props: {
        timestamp: Date;
        killer: string;
        victim: string;
        weapon: string;
    }) {
        Object.assign(this, props);
        this.isWorldKill = props.killer === 'WORLD';
    }
}
