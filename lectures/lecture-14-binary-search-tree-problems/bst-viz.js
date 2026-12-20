/* bst-viz.js — ლექცია 14 · ნაბიჯ-ნაბიჯ ვიზუალიზაციები ყოველი ალგორითმისთვის
   ჩართვა: <script src="bst-viz.js"></script> — არსებული სკრიპტების შემდეგ, </body>-მდე.
   სკრიპტი თვითონ პოულობს .code-filename-ით თითოეულ კოდის ფანჯარას და მის შემდეგ ამატებს პანელს. */
(function () {
  'use strict';
  const fmt = x => x === Infinity ? '+∞' : x === -Infinity ? '-∞' : (x === null || x === undefined ? 'None' : x);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let UID = 0;

  /* ---------- ხის დამხმარე ფუნქციები ---------- */
  const mk = v => ({ id: 'n' + (UID++), v, l: null, r: null });
  const ids = n => n ? [n.id, ...ids(n.l), ...ids(n.r)] : [];
  function nums(s) {
    const a = String(s).split(/[\s,]+/).filter(Boolean).map(x => parseInt(x, 10)).filter(x => !Number.isNaN(x));
    if (a.length > 15) throw new Error('მაქსიმუმ 15 ელემენტი');
    return a;
  }
  function fromLevel(str) {            // "10,5,20,null,null,9,25"
    const vals = String(str).split(/[\s,]+/).filter(Boolean).map(x => { const n = parseInt(x, 10); return Number.isNaN(n) ? null : n; });
    if (vals.length > 31) throw new Error('ზედმეტად დიდი ხე');
    if (!vals.length || vals[0] === null) return null;
    const root = mk(vals[0]), q = [root]; let i = 1;
    while (q.length && i < vals.length) {
      const n = q.shift();
      if (i < vals.length) { const v = vals[i++]; if (v !== null) { n.l = mk(v); q.push(n.l); } }
      if (i < vals.length) { const v = vals[i++]; if (v !== null) { n.r = mk(v); q.push(n.r); } }
    }
    if (ids(root).length > 15) throw new Error('მაქსიმუმ 15 კვანძი');
    return root;
  }
  function bstIns(r, k) {
    if (!r) return mk(k);
    let c = r;
    for (;;) {
      if (k === c.v) return r;
      if (k < c.v) { if (!c.l) { c.l = mk(k); break; } c = c.l; }
      else { if (!c.r) { c.r = mk(k); break; } c = c.r; }
    }
    return r;
  }
  function fromKeys(str) { let r = null; nums(str).forEach(k => { r = bstIns(r, k); }); return r; }
  function layout(root) {
    const pos = {}; let c = 0, md = 0;
    (function f(n, d) { if (!n) return; f(n.l, d + 1); pos[n.id] = { x: c++, y: d, n }; md = Math.max(md, d); f(n.r, d + 1); })(root, 0);
    return { pos, count: c, md };
  }

  /* ---------- ნაბიჯების ჩამწერი ---------- */
  function rec() {
    const T = [], stk = [], done = {}, labs = {};
    function S(ln, note, vars, o) {
      o = o || {};
      const cls = {}, top = stk[stk.length - 1];
      if (top && top.id) cls[top.id] = 'cur';
      Object.assign(cls, done, o.cls || {});
      T.push({
        ln, note, vars: vars || [], stack: stk.map(f => f.t), cls,
        lab: Object.assign({}, labs, o.lab || {}),
        path: o.path || stk.filter(f => f.id).map(f => f.id),
        show: o.show, ghost: o.ghost, arr: o.arr
      });
    }
    return { T, stk, done, labs, S };
  }
  const nm = n => n ? n.v : 'None';

  /* ---------- A · Validate (ექსტრემუმებით) ---------- */
  function genA(v) {
    const root = fromLevel(v.tree), r = rec(), { T, stk, done, S } = r; let work = 0;
    const mx = n => n ? Math.max(n.v, mx(n.l), mx(n.r)) : -Infinity;
    const mn = n => n ? Math.min(n.v, mn(n.l), mn(n.r)) : Infinity;
    function f(n) {
      stk.push({ t: `isBST(${nm(n)})`, id: n && n.id });
      const V = x => { const a = [['node', nm(n)]]; if (x) a.push(x); a.push(['max/min-ით გავლილი კვანძები (ჯამი)', work]); return a; };
      S(11, `გამოძახება <b>isBST(${nm(n)})</b> — იქმნება ახალი scope`, V());
      if (!n) { S(12, 'node is None → საბაზისო შემთხვევა', V()); S(13, 'return True', V()); stk.pop(); return true; }
      S(12, 'node ≠ None — გრძელდება', V());
      for (const [side, ln, fn, label] of [['l', 14, mx, 'maxValue(node.left)'], ['r', 16, mn, 'minValue(node.right)']]) {
        const c = n[side], word = side === 'l' ? 'მარცხენა' : 'მარჯვენა';
        if (!c) { S(ln, `${word} შვილი არ არსებობს — შემოწმება გამოტოვებულია`, V()); continue; }
        const m = fn(c), sub = ids(c); work += sub.length;
        const bad = side === 'l' ? m >= n.v : m <= n.v, op = side === 'l' ? '≥' : '≤';
        const cls = {}; sub.forEach(id => { cls[id] = 'scan'; });
        S(ln, `${label} გადის <b>${sub.length}</b> კვანძს (სტრიქონები ${side === 'l' ? '1–4' : '6–9'}) და აბრუნებს <b>${m}</b>. ${m} ${op} ${n.v}? → ${bad ? '<b>დიახ</b>' : 'არა'}`, V([label, m]), { cls });
        if (bad) { done[n.id] = 'bad'; S(ln + 1, 'return False — BST-ის თვისება დაირღვა', V(), { cls }); stk.pop(); return false; }
      }
      S(18, 'ორივე შემოწმება გავიდა → ვამოწმებთ ქვეხეებს რეკურსიულად', V());
      const a = f(n.l);
      if (!a) { done[n.id] = 'bad'; S(18, 'მარცხენა ქვეხე False → <code>and</code> წყდება, მარჯვენა აღარ მოწმდება', V()); stk.pop(); return false; }
      const b = f(n.r);
      done[n.id] = b ? 'ok' : 'bad';
      S(18, `return ${a} and ${b} → <b>${b}</b>`, V()); stk.pop(); return b;
    }
    const res = f(root);
    S(18, `საბოლოო შედეგი: <b>${res ? 'True — ვალიდური BST' : 'False — არ არის BST'}</b>`, [['შედეგი', res], ['სულ გავლილი კვანძები', work]]);
    return { root, steps: T };
  }

  /* ---------- B · Validate (მინ/მაქს დიაპაზონი) ---------- */
  function genB(v) {
    const root = fromLevel(v.tree), r = rec(), { T, stk, done, labs, S } = r;
    S(10, 'isBST(root) → isBstUtil(root, -∞, +∞)', [['root', nm(root)], ['min_val', '-∞'], ['max_val', '+∞']]);
    function f(n, lo, hi) {
      stk.push({ t: `isBstUtil(${nm(n)}, ${fmt(lo)}, ${fmt(hi)})`, id: n && n.id });
      const V = [['node', nm(n)], ['min_val', fmt(lo)], ['max_val', fmt(hi)]];
      if (n) labs[n.id] = `[${fmt(lo)}, ${fmt(hi)}]`;
      S(1, `ახალი scope — დასაშვები დიაპაზონი: <b>[${fmt(lo)}, ${fmt(hi)}]</b>`, V);
      if (!n) { S(2, 'node is None', V); S(3, 'return True — ცარიელი ქვეხე ყოველთვის ვალიდურია', V); stk.pop(); return true; }
      const bad = n.v < lo || n.v > hi;
      S(4, `${n.v} &lt; ${fmt(lo)} ან ${n.v} &gt; ${fmt(hi)}? → ${bad ? '<b>დიახ — დიაპაზონს გარეთაა</b>' : 'არა, დიაპაზონშია'}`, V);
      if (bad) { done[n.id] = 'bad'; S(5, 'return False', V); stk.pop(); return false; }
      S(6, `მარცხენა: isBstUtil(left, ${fmt(lo)}, <b>${n.v}-1 = ${n.v - 1}</b>) — ზედა ზღვარი მცირდება`, V);
      if (!f(n.l, lo, n.v - 1)) { done[n.id] = 'bad'; S(6, 'მარცხენა False → <code>and</code> წყდება', V); stk.pop(); return false; }
      S(7, `მარჯვენა: isBstUtil(right, <b>${n.v}+1 = ${n.v + 1}</b>, ${fmt(hi)}) — ქვედა ზღვარი იზრდება`, V);
      const b = f(n.r, n.v + 1, hi);
      done[n.id] = b ? 'ok' : 'bad';
      S(7, `return ${b}`, V); stk.pop(); return b;
    }
    const res = f(root, -Infinity, Infinity);
    S(10, `საბოლოო შედეგი: <b>${res ? 'True — ვალიდური BST' : 'False — არ არის BST'}</b>`, [['შედეგი', res]]);
    return { root, steps: T };
  }

  /* ---------- C · Validate (inorder + prev) ---------- */
  function genC(v) {
    const root = fromLevel(v.tree), r = rec(), { T, stk, done, S } = r; let prev = null; const seq = [];
    const V0 = () => [['prev[0]', fmt(prev)], ['inorder-ით ნანახი', '[' + seq.join(', ') + ']']];
    S(11, 'isBST(root)', [['root', nm(root)]]);
    S(12, 'prev = [None] — ერთელემენტიანი სია „გაზიარებული" ცვლადისთვის', V0());
    S(13, 'isValidBst(root, prev)', V0());
    function f(n) {
      stk.push({ t: `isValidBst(${nm(n)}, prev)`, id: n && n.id });
      const V = () => [['node', nm(n)], ...V0()];
      S(1, `ახალი scope: node = <b>${nm(n)}</b>`, V());
      if (!n) { S(2, 'node is None', V()); S(3, 'return True', V()); stk.pop(); return true; }
      S(4, 'ჯერ მარცხენა ქვეხე (inorder: მარცხენა → ფესვი → მარჯვენა)', V());
      if (!f(n.l)) { done[n.id] = 'bad'; S(5, 'return False', V()); stk.pop(); return false; }
      const bad = prev !== null && prev >= n.v;
      S(6, `prev[0] ≥ node.data? ${fmt(prev)} ≥ ${n.v} → ${bad ? '<b>დიახ — მიმდევრობა არ იზრდება</b>' : 'არა'}`, V());
      if (bad) { done[n.id] = 'bad'; S(7, 'return False', V()); stk.pop(); return false; }
      prev = n.v; seq.push(n.v); done[n.id] = 'ok';
      S(8, `prev[0] = ${n.v} — ეს კვანძი „გავიდა" და ხდება წინა`, V());
      S(9, 'ახლა მარჯვენა ქვეხე', V());
      const b = f(n.r);
      if (!b) done[n.id] = 'bad';
      S(9, `return ${b}`, V()); stk.pop(); return b;
    }
    const res = f(root);
    S(13, `საბოლოო შედეგი: <b>${res ? 'True — ვალიდური BST' : 'False — არ არის BST'}</b>`, V0());
    return { root, steps: T };
  }

  /* ---------- Search ---------- */
  function genS(v) {
    const root = fromKeys(v.keys), key = nums(v.key)[0];
    if (key === undefined) throw new Error('შეიყვანეთ key');
    const r = rec(), { T, stk, done, S } = r; let cmp = 0;
    S(1, `<b>search(root, ${key})</b> — პირველი გამოძახება`, [['root', nm(root)], ['key', key], ['შედარებები', 0]]);
    function f(n, par, side) {
      stk.push({ t: `search(${nm(n)}, ${key})`, id: n && n.id });
      const V = () => [['root', nm(n)], ['key', key], ['შედარებები', cmp]];
      const gh = n ? null : { p: par.id, s: side };
      S(1, `ახალი scope: root = <b>${nm(n)}</b>, key = ${key}`, V(), { ghost: gh });
      if (!n) { S(2, 'root is None → ქვეხე ამოიწურა', V(), { ghost: gh }); S(3, 'return None — <b>ვერ მოიძებნა</b>', V(), { ghost: gh }); stk.pop(); return null; }
      cmp++;
      const eq = n.v === key;
      S(2, `root is None? არა. root.key == key? ${n.v} == ${key} → ${eq ? '<b>დიახ</b>' : 'არა'}`, V());
      if (eq) { done[n.id] = 'found'; S(3, 'return root — <b>ნაპოვნია!</b>', V()); stk.pop(); return n; }
      done[n.id] = 'scan';
      let x;
      if (n.v < key) {
        S(4, `root.key &lt; key? ${n.v} &lt; ${key} → დიახ, ვეძებთ <b>მარჯვნივ</b>`, V());
        S(5, 'return search(root.right, key)', V()); x = f(n.r, n, 'r');
        S(5, `ქვედა გამოძახებამ დააბრუნა <b>${nm(x)}</b> — ვაბრუნებთ ზემოთ`, V());
      } else {
        S(4, `root.key &lt; key? ${n.v} &lt; ${key} → არა, ვეძებთ <b>მარცხნივ</b>`, V());
        S(6, 'return search(root.left, key)', V()); x = f(n.l, n, 'l');
        S(6, `ქვედა გამოძახებამ დააბრუნა <b>${nm(x)}</b> — ვაბრუნებთ ზემოთ`, V());
      }
      stk.pop(); return x;
    }
    f(root, null, null);
    return { root, steps: T };
  }

  /* ---------- Insert (იტერაციული) ---------- */
  function genI(v) {
    const root = fromKeys(v.keys), key = nums(v.key)[0];
    if (key === undefined) throw new Error('შეიყვანეთ key');
    const r = rec(), { T, done, S } = r, temp = mk(key);
    let par = null, side = null, dup = false;
    if (root) {
      let c = root;
      while (c) { par = c; if (key === c.v) { dup = true; break; } side = key < c.v ? 'l' : 'r'; c = c[side]; }
      if (!dup) par[side] = temp;
    }
    const fin = root || temp, base = new Set(ids(fin)); base.delete(temp.id);
    const show = w => { const s = new Set(base); if (w) s.add(temp.id); return s; };
    const ch = (n, s) => { const c = n[s]; return c && c !== temp ? c : null; };
    let parent = null, curr = null, it = 0, last = null; const vis = [];
    const V = () => [['key', key], ['iteration', it], ['parent', nm(parent)], ['curr', nm(curr)]];
    const pl = () => { const o = {}; if (parent) o[parent.id] = 'parent'; if (curr) o[curr.id] = o[curr.id] ? 'parent = curr' : 'curr'; return o; };
    const E = (ln, note, ex) => S(ln, note, V(), Object.assign({ show: show(false), path: vis.slice(), lab: pl(), cls: curr ? { [curr.id]: 'cur' } : {} }, ex || {}));
    E(1, `<b>insert(root, ${key})</b> — გამოძახება`);
    E(2, `temp = Node(${key}) — ახალი კვანძი შეიქმნა, მაგრამ ჯერ ხეში არ არის`);
    E(3, `root is None? ${root ? 'არა' : 'დიახ'}`);
    if (!root) { E(4, 'return temp — ცარიელი ხის შემთხვევაში ახალი კვანძი ხდება ფესვი', { show: show(true), cls: { [temp.id]: 'newn' } }); return { root: fin, steps: T }; }
    E(5, 'parent = None'); curr = root; E(6, 'curr = root');
    while (true) {
      const ghost = !curr && parent ? { p: parent.id, s: last } : null;
      E(7, curr ? `curr = ${curr.v} ≠ None → ციკლის <b>ახალი იტერაცია</b>` : 'curr is None → ციკლი მთავრდება, ახალი კვანძის ადგილი ნაპოვნია', { ghost });
      if (!curr) break;
      it++; parent = curr; vis.push(curr.id); done[curr.id] = 'scan';
      E(8, `parent = curr (${parent.v}) — ვიმახსოვრებთ, საიდან ჩავედით`);
      const gt = curr.v > key;
      E(9, `curr.key &gt; key? ${curr.v} &gt; ${key} → ${gt ? 'დიახ' : 'არა'}`);
      if (gt) { E(10, 'curr = curr.left'); last = 'l'; curr = ch(curr, 'l'); continue; }
      const lt = curr.v < key;
      E(11, `curr.key &lt; key? ${curr.v} &lt; ${key} → ${lt ? 'დიახ' : 'არა'}`);
      if (lt) { E(12, 'curr = curr.right'); last = 'r'; curr = ch(curr, 'r'); continue; }
      E(13, 'else — გასაღები უკვე არსებობს'); E(14, 'return root — დუბლიკატი არ ემატება');
      return { root: fin, steps: T };
    }
    const gt = parent.v > key;
    E(15, `parent.key &gt; key? ${parent.v} &gt; ${key} → ${gt ? 'დიახ' : 'არა'}`);
    if (gt) E(16, `parent.left = temp — ${key} ხდება ${parent.v}-ის მარცხენა შვილი`, { show: show(true), cls: { [temp.id]: 'newn' } });
    else { E(17, 'else'); E(18, `parent.right = temp — ${key} ხდება ${parent.v}-ის მარჯვენა შვილი`, { show: show(true), cls: { [temp.id]: 'newn' } }); }
    done[temp.id] = 'newn';
    E(19, 'return root', { show: show(true) });
    return { root: fin, steps: T };
  }

  /* ---------- Sorted Array → BST ---------- */
  function genK(v) {
    const a = nums(v.arr).sort((x, y) => x - y);
    if (!a.length) throw new Error('შეიყვანეთ მასივი');
    const by = {};
    const root = (function pre(s, e) { if (s > e) return null; const m = s + ((e - s) >> 1), n = mk(a[m]); by[m] = n; n.l = pre(s, m - 1); n.r = pre(m + 1, e); return n; })(0, a.length - 1);
    const r = rec(), { T, stk, done, S } = r, shown = new Set(), chosen = [];
    const SS = (ln, note, vars, s, e, m, ex) => S(ln, note, vars, Object.assign({ arr: { a, s, e, m, done: chosen.slice() }, show: new Set(shown) }, ex || {}));
    SS(10, `sortedArrayToBST(arr) — arr = [${a.join(', ')}]`, [['len(arr)', a.length]], 0, a.length - 1);
    SS(11, `ვიძახებთ sortedArrayToBSTRecur(arr, 0, ${a.length - 1})`, [['len(arr)', a.length]], 0, a.length - 1);
    function f(s, e) {
      stk.push({ t: `Recur(arr, ${s}, ${e})`, id: null });
      const V = m => [['start', s], ['end', e], ['mid', m === undefined ? '—' : m], ['arr[mid]', m === undefined ? '—' : a[m]]];
      if (s > e) { SS(2, `start &gt; end? ${s} &gt; ${e} → დიახ`, V(), s, e); SS(3, 'return None — დიაპაზონი ცარიელია', V(), s, e); stk.pop(); return; }
      SS(1, `ახალი scope: start=${s}, end=${e} → ქვემასივი [${a.slice(s, e + 1).join(', ')}]`, V(), s, e);
      SS(2, `start &gt; end? ${s} &gt; ${e} → არა`, V(), s, e);
      const m = s + ((e - s) >> 1), n = by[m];
      SS(4, `mid = ${s} + (${e} − ${s}) // 2 = <b>${m}</b>`, V(m), s, e, m);
      stk[stk.length - 1].id = n.id; shown.add(n.id); chosen.push(m);
      SS(5, `root = Node(arr[${m}]) = Node(<b>${a[m]}</b>) — შუა ელემენტი ხდება ამ ქვეხის ფესვი`, V(m), s, e, m, { cls: { [n.id]: 'newn' } });
      SS(6, `root.left = Recur(arr, ${s}, ${m - 1})`, V(m), s, e, m);
      f(s, m - 1);
      SS(6, 'მარცხენა ქვეხე მზადაა', V(m), s, e, m);
      SS(7, `root.right = Recur(arr, ${m + 1}, ${e})`, V(m), s, e, m);
      f(m + 1, e);
      done[n.id] = 'ok';
      SS(8, `return root (${a[m]})`, V(m), s, e, m);
      stk.pop();
    }
    f(0, a.length - 1);
    const dup = new Set(a).size !== a.length;
    SS(11, dup ? '⚠️ დასრულდა, მაგრამ მასივში დუბლიკატებია — ხე <b>არ არის მკაცრი BST</b>' : `დასრულდა — ფესვი <b>${root.v}</b>, ხე დაბალანსებულია`, [['კვანძები', a.length]], 0, a.length - 1, undefined);
    return { root, steps: T };
  }

  /* ---------- კოდი (პირდაპირ ლექციიდან, კომენტარების გარეშე) ---------- */
  const CODE_A = `def maxValue(node):
    if node is None:
        return float('-inf')
    return max(node.data, maxValue(node.left), maxValue(node.right))

def minValue(node):
    if node is None:
        return float('inf')
    return min(node.data, minValue(node.left), minValue(node.right))

def isBST(node):
    if node is None:
        return True
    if node.left and maxValue(node.left) >= node.data:
        return False
    if node.right and minValue(node.right) <= node.data:
        return False
    return isBST(node.left) and isBST(node.right)`;
  const CODE_B = `def isBstUtil(node, min_val, max_val):
    if node is None:
        return True
    if node.data < min_val or node.data > max_val:
        return False
    return (isBstUtil(node.left, min_val, node.data - 1) and
            isBstUtil(node.right, node.data + 1, max_val))

def isBST(root):
    return isBstUtil(root, float('-inf'), float('inf'))`;
  const CODE_C = `def isValidBst(node, prev):
    if node is None:
        return True
    if not isValidBst(node.left, prev):
        return False
    if prev[0] is not None and prev[0] >= node.data:
        return False
    prev[0] = node.data
    return isValidBst(node.right, prev)

def isBST(root):
    prev = [None]
    return isValidBst(root, prev)`;
  const CODE_S = `def search(root, key):
    if root is None or root.key == key:
        return root
    if root.key < key:
        return search(root.right, key)
    return search(root.left, key)`;
  const CODE_I = `def insert(root, key):
    temp = Node(key)
    if root is None:
        return temp
    parent = None
    curr = root
    while curr is not None:
        parent = curr
        if curr.key > key:
            curr = curr.left
        elif curr.key < key:
            curr = curr.right
        else:
            return root
    if parent.key > key:
        parent.left = temp
    else:
        parent.right = temp
    return root`;
  const CODE_K = `def sortedArrayToBSTRecur(arr, start, end):
    if start > end:
        return None
    mid = start + (end - start) // 2
    root = Node(arr[mid])
    root.left = sortedArrayToBSTRecur(arr, start, mid - 1)
    root.right = sortedArrayToBSTRecur(arr, mid + 1, end)
    return root

def sortedArrayToBST(arr):
    return sortedArrayToBSTRecur(arr, 0, len(arr) - 1)`;

  const LV = [{ k: 'tree', l: 'ხე (level-order, null = ცარიელი)', d: '10,5,20,null,null,9,25', w: 250 }];
  const LV_PRE = [['✗ 9 მარჯვნივაა', { tree: '10,5,20,null,null,9,25' }], ['✓ ვალიდური', { tree: '8,3,10,1,6,null,14' }], ['✗ 6 &lt; 7', { tree: '2,1,7,null,null,null,6' }], ['ჯაჭვი 1→2→3→4', { tree: '1,null,2,null,3,null,4' }]];
  const KS = [{ k: 'keys', l: 'ხის გასაღებები (ჩასმის რიგით)', d: '50,30,70,20,40,60,80', w: 220 }];
  const CFG = [
    { after: 'validate_bst_naive.py', title: 'Validate BST · პირველი მიდგომა', sub: 'თითო კვანძზე მთელი ქვეხის გავლა — დააკვირდით „გავლილი კვანძების" მრიცხველს (O(n²))', code: CODE_A, gen: genA, fields: LV, presets: LV_PRE },
    { after: 'validate_bst_range.py', title: 'Validate BST · მინ/მაქს დიაპაზონი', sub: 'თითო კვანძის ქვეშ ჩანს მისთვის დასაშვები დიაპაზონი [min, max]', code: CODE_B, gen: genB, fields: LV, presets: LV_PRE },
    { after: 'validate_bst_inorder.py', title: 'Validate BST · Inorder + prev', sub: 'prev[0] და უკვე ნანახი inorder მიმდევრობა მარჯვენა პანელზე', code: CODE_C, gen: genC, fields: LV, presets: LV_PRE },
    { after: 'search_bst.py', title: 'Search in BST', sub: 'რეკურსიული გამოძახებები სტეკში; ყვითელი რკალები — გავლილი მარშრუტი', code: CODE_S, gen: genS, fields: KS.concat([{ k: 'key', l: 'საძებნი key', d: '60', w: 60 }]), presets: [['key = 60 (არსებობს)', { keys: '50,30,70,20,40,60,80', key: '60' }], ['key = 65 (არ არსებობს)', { keys: '50,30,70,20,40,60,80', key: '65' }], ['key = 50 (ფესვი)', { keys: '50,30,70,20,40,60,80', key: '50' }]] },
    { after: 'insert_bst_iterative.py', title: 'Insert into BST (იტერაციული)', sub: 'parent / curr მაჩვენებლები და ციკლის იტერაციის ნომერი', code: CODE_I, gen: genI, noStack: true, fields: KS.concat([{ k: 'key', l: 'ჩასასმელი key', d: '65', w: 60 }]), presets: [['key = 65', { keys: '50,30,70,20,40,60,80', key: '65' }], ['key = 10', { keys: '50,30,70,20,40,60,80', key: '10' }], ['key = 40 (დუბლიკატი)', { keys: '50,30,70,20,40,60,80', key: '40' }], ['ცარიელი ხე', { keys: '', key: '7' }]] },
    { after: 'sorted_array_to_bst.py', title: 'Sorted Array → BST', sub: 'ზემოთ — მასივი: მიმდინარე [start, end] დიაპაზონი და mid; ქვემოთ — ხე, რომელიც თანდათან იზრდება', code: CODE_K, gen: genK, fields: [{ k: 'arr', l: 'დალაგებული მასივი', d: '1,2,3,4,5,6,7', w: 200 }], presets: [['7 ელემენტი', { arr: '1,2,3,4,5,6,7' }], ['5 ელემენტი', { arr: '1,2,3,4,5' }], ['⚠️ დუბლიკატით', { arr: '1,2,2,3' }]] }
  ];

  if (typeof document === 'undefined') { if (typeof module !== 'undefined') module.exports = { genA, genB, genC, genS, genI, genK }; return; }

  /* ---------- CSS ---------- */
  const st = document.createElement('style');
  st.textContent = `
.vz{margin:28px 0}
.vz .vz-head{font-family:var(--serif);font-size:18px;margin:0 0 16px;color:var(--ink)}
.vz .vz-head small{display:block;font:400 12.5px var(--sans);color:var(--muted);margin-top:5px}
.vz .viz-controls input[type=text]{width:auto}
.vz .vz-main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:14px;align-items:start}
@media(max-width:900px){.vz .vz-main{grid-template-columns:1fr}}
.vz-code{background:var(--code-bg);border:1px solid var(--line);border-radius:10px;padding:8px 0;overflow-x:auto;font-family:var(--mono);font-size:12.8px;line-height:1.7}
.vz-code .cl{display:flex;border-left:3px solid transparent;white-space:pre;padding-right:12px}
.vz-code .ln{width:36px;text-align:right;padding-right:12px;color:#4b5266;user-select:none;flex-shrink:0}
.vz-code .cl.on{background:rgba(217,166,78,.17);border-left-color:var(--gold)}
.vz-code .cl.on .ln{color:var(--gold)}
.vz .vz-info{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}
.vz .vz-info.one{grid-template-columns:1fr}
@media(max-width:700px){.vz .vz-info{grid-template-columns:1fr}}
.vz-box{background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:12px 14px}
.vz-box h5{margin:0 0 8px;font:600 11.5px var(--mono);color:var(--muted);text-transform:uppercase;letter-spacing:.6px}
.vz-vars{width:100%;border-collapse:collapse;font:13px var(--mono)}
.vz-vars td{padding:4px 6px;border-bottom:1px dashed var(--line);color:var(--muted)}
.vz-vars td:last-child{text-align:right;color:var(--gold);font-weight:600}
.vz-vars tr.chg td:last-child{background:rgba(90,194,182,.2);color:var(--teal);border-radius:4px}
.vz .fr{font:12.5px var(--mono);padding:5px 9px;border:1px solid var(--line);border-radius:6px;margin-bottom:4px;color:var(--muted)}
.vz .fr.top{border-color:var(--gold);color:var(--gold);background:rgba(217,166,78,.08)}
.vz .vz-note{min-height:46px;line-height:1.6;font-family:var(--sans)}
.vz .viz-controls.vz-ctl{border:0;padding:0;margin:14px 0 0}
.vz .vz-ctl .btn{padding:8px 13px}
.vz .vz-ctl select{background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:7px 8px;font:13px var(--mono)}
.vz .vz-cnt{font:13px var(--mono);color:var(--muted);margin-left:auto}
.vz .vz-seek{width:100%;margin-top:12px;accent-color:var(--gold)}
.vz .vz-leg{font:12px var(--mono);color:var(--muted);margin:10px 0 0;display:flex;gap:14px;flex-wrap:wrap}
.vz .vz-leg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:-1px}
.vz svg .nc{fill:var(--bg-panel-2);stroke:var(--muted);stroke-width:2}
.vz svg .nc.cur{fill:rgba(217,166,78,.3);stroke:var(--gold);stroke-width:3.5}
.vz svg .nc.ok{fill:rgba(124,184,143,.2);stroke:var(--green)}
.vz svg .nc.bad{fill:rgba(201,123,132,.3);stroke:var(--rose);stroke-width:3.5}
.vz svg .nc.scan{fill:rgba(90,194,182,.16);stroke:var(--teal)}
.vz svg .nc.found{fill:rgba(124,184,143,.35);stroke:var(--green);stroke-width:3.5}
.vz svg .nc.newn{fill:rgba(90,194,182,.3);stroke:var(--teal);stroke-width:3.5}
.vz svg .vz-lab{fill:var(--gold);font:600 10.5px var(--mono);text-anchor:middle}
.vz .av{display:flex;gap:4px;margin-bottom:10px;flex-wrap:wrap}
.vz .ac{min-width:38px;text-align:center;border:1px solid var(--line);border-radius:6px;padding:4px 6px;font:13px var(--mono);color:var(--muted);opacity:.45}
.vz .ac i{display:block;font-size:10px;font-style:normal}
.vz .ac.in{opacity:1;border-color:var(--teal);color:var(--ink)}
.vz .ac.dn{opacity:1;border-color:var(--green);background:rgba(124,184,143,.15)}
.vz .ac.mid{opacity:1;border-color:var(--gold);background:rgba(217,166,78,.28);color:var(--gold)}`;
  document.head.appendChild(st);

  /* ---------- ხის და მასივის დახატვა ---------- */
  function drawTree(svg, root, s) {
    if (!root) { svg.setAttribute('viewBox', '0 0 320 90'); svg.innerHTML = '<text x="160" y="48" text-anchor="middle" fill="#7C849A" font-family="JetBrains Mono" font-size="13">ხე ცარიელია (None)</text>'; return; }
    const { pos, count, md } = layout(root), SL = 58, M = 34, VY = 76;
    const W = Math.max(2 * M + (count - 1) * SL, 300), H = 26 + md * VY + 78;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = 'auto';
    const X = n => M + pos[n.id].x * SL + (W > 2 * M + (count - 1) * SL ? 0 : 0), Y = n => 26 + pos[n.id].y * VY;
    const vis = n => !s.show || s.show.has(n.id), P = new Set(s.path || []);
    let h = '';
    (function e(n) {
      if (!n) return;
      for (const c of [n.l, n.r]) {
        if (c && vis(n) && vis(c)) h += `<line class="edge${P.has(n.id) && P.has(c.id) ? ' path' : ''}" x1="${X(n)}" y1="${Y(n)}" x2="${X(c)}" y2="${Y(c)}"/>`;
        if (c) e(c);
      }
    })(root);
    if (s.ghost) {
      const pn = pos[s.ghost.p].n, gx = X(pn) + (s.ghost.s === 'l' ? -1 : 1) * 26, gy = Y(pn) + 56;
      h += `<line class="edge path" stroke-dasharray="4 4" x1="${X(pn)}" y1="${Y(pn)}" x2="${gx}" y2="${gy}"/><circle class="nc" style="stroke-dasharray:4 3" cx="${gx}" cy="${gy}" r="15"/><text class="node-text" style="font-size:9px" x="${gx}" y="${gy}">None</text>`;
    }
    Object.values(pos).forEach(({ n }) => {
      if (!vis(n)) return;
      h += `<circle class="nc ${s.cls[n.id] || ''}" cx="${X(n)}" cy="${Y(n)}" r="20"/><text class="node-text" x="${X(n)}" y="${Y(n)}">${n.v}</text>`;
      if (s.lab && s.lab[n.id]) h += `<text class="vz-lab" x="${X(n)}" y="${Y(n) + 36}">${esc(s.lab[n.id])}</text>`;
    });
    svg.innerHTML = h;
  }
  function drawArr(el, s) {
    if (!s.arr) { el.innerHTML = ''; return; }
    const { a, s: st0, e, m, done } = s.arr;
    el.innerHTML = '<div class="av">' + a.map((x, i) => `<div class="ac${i >= st0 && i <= e ? ' in' : ''}${done.includes(i) ? ' dn' : ''}${i === m ? ' mid' : ''}"><b>${x}</b><i>${i}</i></div>`).join('') + '</div>';
  }

  /* ---------- პანელის აწყობა ---------- */
  function mount(cfg) {
    const an = [...document.querySelectorAll('.code-filename')].find(e => e.textContent.trim() === cfg.after);
    if (!an) return;
    const el = document.createElement('div'); el.className = 'viz-panel vz';
    const fl = cfg.fields.map(f => `<label>${f.l}:</label><input type="text" data-k="${f.k}" value="${f.d}" style="width:${f.w}px">`).join('');
    const pr = cfg.presets.map((p, j) => `<button class="btn ghost" data-p="${j}">${p[0]}</button>`).join('');
    el.innerHTML = `<h4 class="vz-head">🎬 ვიზუალიზაცია · ${cfg.title}<small>${cfg.sub}</small></h4>
<div class="viz-controls">${fl}<button class="btn teal" data-a="apply">დაყენება</button>${pr}</div>
<div class="vz-main"><div class="vz-code"></div><div><div class="vz-arr"></div><div class="tree-svg-wrap"><svg width="100%"></svg></div>
<div class="vz-leg"><span><i style="background:#D9A64E"></i>მიმდინარე</span><span><i style="background:#5AC2B6"></i>გავლილი / ახალი</span><span><i style="background:#7CB88F"></i>ვალიდური / ნაპოვნი</span><span><i style="background:#C97B84"></i>დარღვევა</span></div></div></div>
<div class="vz-info${cfg.noStack ? ' one' : ''}"><div class="vz-box"><h5>მიმდინარე scope · ცვლადები</h5><table class="vz-vars"></table></div>${cfg.noStack ? '' : '<div class="vz-box"><h5>გამოძახებების სტეკი (ზემოდან — აქტიური)</h5><div class="vz-stack"></div></div>'}</div>
<div class="viz-status vz-note"></div>
<div class="viz-controls vz-ctl"><button class="btn ghost" data-a="first">⏮</button><button class="btn ghost" data-a="prev">◀</button><button class="btn" data-a="play">▶ დაწყება</button><button class="btn ghost" data-a="next">▶|</button><button class="btn ghost" data-a="last">⏭</button><select data-a="speed"><option value="1500">ნელა</option><option value="850" selected>საშუალო</option><option value="380">სწრაფად</option></select><span class="vz-cnt"></span></div>
<input type="range" class="vz-seek" min="0" value="0">`;
    an.closest('.code-window').after(el);
    const $ = s => el.querySelector(s), codeEl = $('.vz-code');
    const hl = l => window.hljs && hljs.getLanguage && hljs.getLanguage('python') ? hljs.highlight(l || ' ', { language: 'python' }).value : esc(l);
    codeEl.innerHTML = cfg.code.split('\n').map((l, j) => `<div class="cl" data-n="${j + 1}"><span class="ln">${j + 1}</span><span class="tx">${hl(l)}</span></div>`).join('');
    let steps = [], root = null, i = 0, timer = null;
    const stop = () => { clearInterval(timer); timer = null; $('[data-a=play]').textContent = '▶ დაწყება'; };
    function render() {
      const s = steps[i], p = steps[i - 1];
      codeEl.querySelectorAll('.cl').forEach(c => c.classList.toggle('on', +c.dataset.n === s.ln));
      const pv = {}; if (p) p.vars.forEach(([k, v]) => { pv[k] = String(fmt(v)); });
      $('.vz-vars').innerHTML = s.vars.map(([k, v]) => `<tr class="${p && pv[k] !== String(fmt(v)) ? 'chg' : ''}"><td>${k}</td><td>${esc(fmt(v))}</td></tr>`).join('') || '<tr><td>—</td></tr>';
      const stEl = $('.vz-stack');
      if (stEl) stEl.innerHTML = s.stack.length ? s.stack.slice().reverse().map((t, j) => `<div class="fr${j === 0 ? ' top' : ''}">${esc(t)}</div>`).join('') : '<div class="fr">(ცარიელია)</div>';
      $('.vz-note').innerHTML = `<span class="hl">სტრიქონი ${s.ln}</span> · ${s.note}`;
      $('.vz-cnt').textContent = `ნაბიჯი ${i + 1} / ${steps.length}`;
      const sk = $('.vz-seek'); sk.max = steps.length - 1; sk.value = i;
      el.querySelector('[data-a=first]').disabled = el.querySelector('[data-a=prev]').disabled = i === 0;
      el.querySelector('[data-a=last]').disabled = el.querySelector('[data-a=next]').disabled = i === steps.length - 1;
      drawTree($('svg'), root, s); drawArr($('.vz-arr'), s);
    }
    function load(vals) {
      stop();
      if (vals) Object.keys(vals).forEach(k => { el.querySelector(`[data-k=${k}]`).value = vals[k]; });
      const v = {}; cfg.fields.forEach(f => { v[f.k] = el.querySelector(`[data-k=${f.k}]`).value; });
      try { const o = cfg.gen(v); root = o.root; steps = o.steps; i = 0; render(); }
      catch (err) { $('.vz-note').innerHTML = `<span class="bad">შეცდომა:</span> ${esc(err.message)}`; }
    }
    function go(n) { i = Math.max(0, Math.min(steps.length - 1, n)); render(); }
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.p !== undefined) return load(cfg.presets[+b.dataset.p][1]);
      const a = b.dataset.a;
      if (a === 'apply') load();
      else if (a === 'first') { stop(); go(0); }
      else if (a === 'prev') { stop(); go(i - 1); }
      else if (a === 'next') { stop(); go(i + 1); }
      else if (a === 'last') { stop(); go(steps.length - 1); }
      else if (a === 'play') {
        if (timer) return stop();
        if (i >= steps.length - 1) go(0);
        b.textContent = '⏸ პაუზა';
        timer = setInterval(() => { if (i >= steps.length - 1) return stop(); go(i + 1); }, +$('[data-a=speed]').value);
      }
    });
    $('[data-a=speed]').addEventListener('change', () => { if (timer) { stop(); el.querySelector('[data-a=play]').click(); } });
    $('.vz-seek').addEventListener('input', e => { stop(); go(+e.target.value); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input[type=text]')) load(); });
    load();
  }
  CFG.forEach(mount);
})();