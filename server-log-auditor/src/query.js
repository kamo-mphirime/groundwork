/**
 * Author: Kamo Mphirime
 * Creation Date: 16-Dec-2026
 *
 * Part 2: Procedures as Data & Functional Query Combinators.
 
 */

/**
 * A predicate is a pure function that tests an item and returns true or false.
 *
 * @template T
 * @callback Predicate
 * @param {T} item
 * @returns {boolean}
 */

/**
 * Creates and returns a predicate function that returns `true` when
 * `record[field] === expectedValue` (strict equality).
 *
 * Example:
 *   const isBilling = makeFieldMatcher("service", "billing");
 *   isBilling({ service: "billing", status: 200 }); // true
 *
 * @param {string} field - Property name to inspect on each record object.
 * @param {any} expectedValue - Value to match using strict equality (`===`).
 * @returns {(record: Record<string, any>) => boolean}
 */
export function makeFieldMatcher(field, expectedValue) {
  // TODO: Implement me!
  return function(obj){
    if (!(field in obj)){
      return false
     }
    else if (obj[field]===expectedValue){
      return true
    }
    else  return false
    
  }  
  }

/**
 * Returns a new predicate that evaluates to `true` if and only if
 * BOTH `predA(item)` AND `predB(item)` return `true`.
 *
 * @template T
 * @param {Predicate<T>} predA
 * @param {Predicate<T>} predB
 * @returns {Predicate<T>}
 */
export function andPredicate(predA, predB) {
  // TODO: Implement me!
  return function(item){
    if (predA(item) && predB(item)){
      return true
    }
    else  return false
    
  }  
}

/**
 * Returns a new predicate that evaluates to `true` if
 * EITHER `predA(item)` OR `predB(item)` (or both) return `true`.
 *
 * @template T
 * @param {Predicate<T>} predA
 * @param {Predicate<T>} predB
 * @returns {Predicate<T>}
 */
export function orPredicate(predA, predB) {
  // TODO: Implement me!
  return function(item){
    if (predA(item) || predB(item)){
      return true
    }
    else  return false
    
  } 
}

/**
 * Returns a new predicate that negates `pred`: returns `true` when
 * `pred(item)` is `false`, and `false` when `pred(item)` is `true`.
 *
 * @template T
 * @param {Predicate<T>} pred
 * @returns {Predicate<T>}
 */
export function notPredicate(pred) {
  // TODO: Implement me!
  return function(item){
    return !pred(item)

  }
}

/**
 * Combines an array of predicates into a single predicate that returns `true`
 * if and only if EVERY predicate in `predicates` returns `true` for the item.
 *
 * Edge case: If `predicates` is empty (`[]`), the returned predicate MUST
 * return `true` for any item (vacuous truth — no constraints to fail).
 *
 * @template T
 * @param {readonly Predicate<T>[]} predicates
 * @returns {Predicate<T>}
 */
export function composeAll(predicates) {
  // TODO: Implement me!
  
  return function(item){
    if (!(predicates.length===0)){
      for ( const pred of predicates){
          if (!(pred(item))){
            return false
          }
      }
      return true
    }
    else return true
  }
}

/**
 * Returns a new array containing all items from `records` for which
 * `predicate(item)` returns `true`, preserving original order.
 * Must NOT mutate `records`.
 *
 * @template T
 * @param {readonly T[]} records
 * @param {Predicate<T>} predicate
 * @returns {T[]}
 */
export function filterRecords(records, predicate) {
  // TODO: Implement me!
  let result=[...records]
  for (let entry of  records){
    if (!(predicate(entry))){
      let index=result.indexOf(entry);
      if (index !== -1) {
         result.splice(index, 1);
      }

    }
  }
  return result
}

/**
 * Groups items by the key produced by `keyFn(item)` and returns a `Map`
 * mapping each key to the number of items that produced that key.
 *
 * Example:
 *   groupAndCount([{ service: "auth" }, { service: "auth" }], (r) => r.service)
 *   // => Map { "auth" => 2 }
 *
 * @template T
 * @template K
 * @param {readonly T[]} records
 * @param {(item: T) => K} keyFn
 * @returns {Map<K, number>}
 */
export function groupAndCount(records, keyFn) {
  // TODO: Implement me!
/** @type {Map<K, number>} */
  let result= new Map()
  for (let record of records){
    let item=keyFn(record);
    if (result.has(item)){
      result.set(item, (result.get(item)??0)+1); 
    }
    else 
       result.set(item,1);
  }
  return result

}
