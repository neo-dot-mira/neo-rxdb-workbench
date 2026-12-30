import SearchToolbar from '../../node_modules/neo.mjs/src/grid/SearchToolbar.mjs';
import Label from '../../node_modules/neo.mjs/src/component/Label.mjs';

/** A detached grid carries its own visible status, including a failed/closed subscription. */
class StatusSearchToolbar extends SearchToolbar {
    static config = {className: 'Neo.examples.rxdbInventory.StatusSearchToolbar'};
    construct(config) {
        super.construct(config);
        this.items.push({module: Label, reference: 'statusLabel', cls: ['quote-feed-status'], text: 'Opening local inventory…', flex:'1 0 100%', vdom: {role: 'status', 'aria-live': 'polite'}});
    }
    bindStore(value, oldValue) {
        oldValue?.getSource?.()?.un('connectionStatus', this.syncStatus, this);
        super.bindStore(value, oldValue);
        value?.getSource?.()?.on('connectionStatus', this.syncStatus, this);
    }
    syncFromStore() {super.syncFromStore(); this.syncStatus()}
    syncStatus() {
        const label = this.getItem('statusLabel'), source = this.store?.getSource?.();
        if (!label || !source) return;
        label.text = source.status === 'ready' && !source.statusDetail
            ? `LIVE · local synthetic · ${this.store.count}/${source.count} rows · one local DB instance`
            : `${source.status.toUpperCase()} · ${source.statusDetail || 'waiting for committed snapshot'}`;
    }
}
export default Neo.setupClass(StatusSearchToolbar);
