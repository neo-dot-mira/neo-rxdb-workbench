import Store from '../../node_modules/neo.mjs/src/data/Store.mjs';
import Quote from './Quote.mjs';
import {QuoteSession} from './sdk.mjs';

/** The root store opens one local database instance within the App Worker. No page-realm state copies. */
class Feed extends Store {
    static config = {className: 'Neo.examples.rxdbInventory.Feed', model: Quote, keyProperty: 'id', status_: 'connecting', statusDetail_: ''};
    session = null;
    onConstructed() {
        super.onConstructed();
        this.session = new QuoteSession(rows => {
            this.add(rows.map(row => ({id: row.symbol, ...row})));
        }, row => {
            const receipt = this.updateRows([{key: row.symbol, values: {price: row.price, revision: row.revision}}]);
            if (receipt.missing.length || receipt.errors.length) {
                this.setConnectionStatus('error', 'Committed update could not be applied');
            }
        }, (status, detail) => this.setConnectionStatus(status, detail));
    }
    setConnectionStatus(status, detail = '') {
        this.status = status;
        this.statusDetail = detail;
        this.fire('connectionStatus', {status, detail});
    }
    async bump(symbol) {
        if (this.status !== 'ready') return;
        try {await this.session.bump(symbol)} catch (error) {this.setConnectionStatus(this.status, String(error));}
    }
    destroy(...args) {this.session?.destroy(); super.destroy(...args)}
}
export default Neo.setupClass(Feed);
