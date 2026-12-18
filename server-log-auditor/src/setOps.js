/**
 * Author: Kamo Mphirime
 * Creation Date: 16-Dec-2026
 *
 * Part 1: Pure Mathematical Set Operations.
 *
 */

/**
 * Returns a new Set containing every element that is in `setA`, `setB`, or both.
 * Mathematical definition: A ∪ B = { x | x ∈ A or x ∈ B }
 *
 * @template T
 * @param {ReadonlySet<T>} setA
 * @param {ReadonlySet<T>} setB
 * @returns {Set<T>}
 */
export function union(setA, setB) {
  // TODO: Implement me!
  let array1= [...setA,...setB];
  console.log(array1);
  return  new Set(array1);
}


/**
 * Returns a new Set containing only elements present in BOTH `setA` and `setB`.
 * Mathematical definition: A ∩ B = { x | x ∈ A and x ∈ B }
 *
 * @template T
 * @param {ReadonlySet<T>} setA
 * @param {ReadonlySet<T>} setB
 * @returns {Set<T>}
 */
export function intersection(setA, setB) {
  // TODO: Implement me!
  
  let result= new Set(setA);
 
  for (const x of setA){
    if (!setB.has(x)){
      result.delete(x)
    }
  }
  return result
}

/**
 * Returns a new Set containing elements in `setA` that are NOT in `setB`.
 * Mathematical definition: A \ B = { x | x ∈ A and x ∉ B }
 *
 * @template T
 * @param {ReadonlySet<T>} setA
 * @param {ReadonlySet<T>} setB
 * @returns {Set<T>}
 */
export function difference(setA, setB) {
  // TODO: Implement me!
  let result= new Set(setA);
 
  for (const x of setA){
    if (setB.has(x)){
      result.delete(x)
    }
  }
  return result
}

/**
 * Returns a new Set containing elements in EITHER `setA` or `setB`, but NOT both.
 * Mathematical definition: A Δ B = (A \ B) ∪ (B \ A)
 * Hint: Reuse your `union` and `difference` functions instead of duplicating loops!
 *
 * @template T
 * @param {ReadonlySet<T>} setA
 * @param {ReadonlySet<T>} setB
 * @returns {Set<T>}
 */
export function symmetricDifference(setA, setB) {
  // TODO: Implement me!
  let all =union(setA, setB);
  let filter=intersection(setA, setB);
  for (const x of all){
    if (filter.has(x)){
      all.delete(x);
    }
  }
  return all;
}

/**
 * Returns `true` if every element of `subset` is also an element of `superset`,
 * and `false` otherwise.
 * Edge case: The empty set is a subset of every set (returns `true`).
 *
 * @template T
 * @param {ReadonlySet<T>} subset
 * @param {ReadonlySet<T>} superset
 * @returns {boolean}
 */
export function isSubset(subset, superset) {
  // TODO: Implement me!
  for (const x of  subset){
    if (!(superset.has(x))){
      return false
    }
  }  
  return true
}
