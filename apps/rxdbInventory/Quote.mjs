import Model from '../../node_modules/neo.mjs/src/data/Model.mjs';
class Quote extends Model {
    static config = {
        className: 'Neo.examples.rxdbInventory.Quote',
        keyProperty: 'id',
        fields: [{name: 'id'}, {name: 'symbol', type: 'String'}, {name: 'price', type: 'Int'}, {name: 'revision', type: 'Int'}]
    };
}
export default Neo.setupClass(Quote);
