# შენიშვნა: 
# ქვემოთ მოცემულია გამოცდის პირველი ტიპის
# საკითხებში გამოყენებული ალგორითმები.
# გამოცდაზე ქვემოთ მოცემულ ალგორითმებში გამოტოვებული იქნება რაღაც ნაწილი.
# თქვენი მიზანი იქნება ამ ნაწილის შევსება ისე, რომ ალგორითმმა სწორად იმუშაოს.
# ასევე უნდა შეაფასოთ ალგორითმის დროითი სირთულე (time complexity) და 
# მეხიერებითო სირთულე (space complexity).

# ფაქტორიალის გამოთვლა რექურსიული მეთოდით
def factorial(n: int) -> int:
    if n < 0:
        raise ValueError("n უნდა იყოს არაუარყოფითი")
    if n <= 1:                      
        return 1
    return n * factorial(n - 1)    

# სიის ქვესიმრავლეობის შემოწმება
def is_subset(L1: list, L2: list) -> bool:
    for e1 in L1:
        matched = False
        for e2 in L2:
            if e1 == e2:
                matched = True
                break
        if not matched:
            return False
    return True

# სიების თანაკვეთის გამოთვლა
def intersect(L1: list, L2: list) -> list:
    tmp = []
    for e1 in L1:
        for e2 in L2:
            if e1 == e2:
                tmp.append(e1)
    res = []
    for e in tmp:
        if not (e in res):   # ეს შემოწმებაც თავად O(len(res))-ია!
            res.append(e)
    return res

# ბინარული ძებნა რეკურსიული მეთოდით
def binary_search_rec(arr: list, low: int,
                       high: int, target) -> int:
    if low > high:
        return -1
    mid = low + (high - low) // 2
    if arr[mid] == target:
        return mid
    elif arr[mid] < target:
        return binary_search_rec(arr, mid + 1, high, target)
    else:
        return binary_search_rec(arr, low, mid - 1, target)

# სიის ყველა ქვესიმრავლის გენერირება
def gen_subsets(items: list) -> list[list]:
    if len(items) == 0:
        return [[]]                        
    smaller = gen_subsets(items[:-1])        
    last = items[-1:]
    with_last = [s + last for s in smaller]  
    return smaller + with_last

# ფიბონაჩის იტერაციული მეთოდი
def fib_iter(n: int) -> int:
    if n == 0:
        return 0
    elif n == 1:
        return 1
    fib_i, fib_ii = 0, 1
    for _ in range(n - 1):
        fib_i, fib_ii = fib_ii, fib_i + fib_ii
    return fib_ii

#  რიცხვის სტრინგად გარდაქმნა
def int_to_str(i: int) -> str:
    digits = '0123456789'
    if i == 0:
        return '0'
    is_negative = i < 0
    i = abs(i)
    chars = []
    while i > 0:
        chars.append(digits[i % 10])
        i //= 10
    if is_negative:
        chars.append('-')
    return ''.join(reversed(chars))

# სწრაფი დალაგების ალგორითმი, ჰოარის დანაწილების სქემა
def hoare_partition(arr: list, low: int, high: int) -> int:
    pivot = arr[low]
    i, j = low - 1, high + 1
    while True:
        i += 1
        while arr[i] < pivot:
            i += 1
        j -= 1
        while arr[j] > pivot:
            j -= 1
        if i >= j:
            return j                
        arr[i], arr[j] = arr[j], arr[i]

def quick_sort_hoare(arr: list, low: int, high: int) -> None:
    if low < high:
        pi = hoare_partition(arr, low, high)
        quick_sort_hoare(arr, low, pi)     
        quick_sort_hoare(arr, pi + 1, high)


# მატრიცაში ელემენტის ძებნა
def search_matrix(matrix: list, target: int) -> bool:
    if not matrix or not matrix[0]:
        return False
    rows, cols = len(matrix), len(matrix[0])
    row, col = 0, cols - 1      
    while row < rows and col >= 0:
        if matrix[row][col] == target:
            return True
        elif matrix[row][col] > target:
            col -= 1              
        else:
            row += 1               
    return False

# ბმული სიები
# ბმული სიის კვანძის კლასის განსაზღვრა
class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

# ბმული სიაში ელემენტის ძებნა
def search_linked_list(head: "Node", target) -> bool:
    current = head
    while current is not None:
        if current.data == target:
            return True
        current = current.next
    return False

# ბმული სიაში ელემენტების რაოდენობის დათვლა
def find_length(head: "Node") -> int:
    length = 0
    current = head
    while current is not None:
        length += 1
        current = current.next
    return length


# ბმული სიაში ელემენტის ჩასმა კონკრეტულ პოზიციაზე
def insert_at_position(head: "Node", pos: int, data) -> "Node":
    if pos < 1:
        return head
    if pos == 1:
        new_node = Node(data)
        new_node.next = head
        return new_node

    prev = head
    count = 1
    while count < pos - 1 and prev is not None:
        prev = prev.next
        count += 1
    if prev is None:         
        return head

    new_node = Node(data)
    new_node.next = prev.next
    prev.next = new_node
    return head

# ბმული სიის კონკრეტული პოზიციიდან ელემენტის წაშლა
def delete_at_position(head: "Node", position: int) -> "Node":
    if head is None or position < 1:
        return head
    if position == 1:
        return head.next

    current = head
    for _ in range(position - 2):
        if current is not None:
            current = current.next
    if current is None or current.next is None:
        return head            

    current.next = current.next.next   
    return head


# შუალედირის შემდეგ
# ბმული სიაში ციკლის აღმოჩენა
def detect_loop(head: "Node") -> bool:
    slow = fast = head
    while slow and fast and fast.next:
        slow = slow.next        
        fast = fast.next.next   
        if slow is fast:        
            return True
    return False

# ბმული სიაში დუბლიკატების წაშლა
def remove_duplicates(head: "Node") -> "Node":
    curr = head
    while curr and curr.next:
        if curr.data == curr.next.data:
            curr.next = curr.next.next  
        else:
            curr = curr.next
    return head

# ბმული სიების გაერთიანება
def merge_sorted_lists_iter(a: "Node", b: "Node") -> "Node":
    if not a:
        return b
    if not b:
        return a

    if a.data <= b.data:
        head = tail = a
        a = a.next
    else:
        head = tail = b
        b = b.next

    while a and b:
        if a.data <= b.data:
            tail.next = a; tail = a; a = a.next
        else:
            tail.next = b; tail = b; b = b.next

    tail.next = a if a else b   
    return head


# ორობითი ხეების იდენტურობის შემოწმება
def is_identical(r1: "Node", r2: "Node") -> bool:
    
    if r1 is None and r2 is None:
        return True
    if r1 is None or r2 is None:
        return False
    return (r1.data == r2.data and
            is_identical(r1.left, r2.left) and
            is_identical(r1.right, r2.right))

# მოცემული ორობითი ხისა და გადაწოდებული რიცხვისთვის დავადგინოთ
# არსებობს თუ არა ფესვიდან ფოთლამდე გზა, რომლის სიგრძის ჯამი ტოლია target_sum-ს

def has_path_sum_iter(root: "Node", target_sum: int) -> bool:
    if root is None:
        return False

    stack = [root]
    sums = [root.data]

    while stack:
        node = stack.pop()
        current_sum = sums.pop()
        if node.left is None and node.right is None and current_sum == target_sum:
            return True
        if node.left:
            stack.append(node.left)
            sums.append(current_sum + node.left.data)
        if node.right:
            stack.append(node.right)
            sums.append(current_sum + node.right.data)
    return False

# ჰიპში ელემენტის ჩასმა
def insertKey(self, x) -> None:
    if self.heapSize == self.maxSize:
        print("Overflow: Could not insertKey")
        return
    self.heapSize += 1
    i = self.heapSize - 1
    self.arr[i] = x
    while i != 0 and self.arr[self.parent(i)] < self.arr[i]:
        self.arr[i], self.arr[self.parent(i)] = self.arr[self.parent(i)], self.arr[i]
        i = self.parent(i)


# დალაგება გროვის საშუალებით
def heapify(arr: list, n: int, i: int) -> None:
    """i-ური კვანძის ქვეხეს heap-ის თვისებას უბრუნებს — arr[:n] ფარგლებში."""
    largest = i
    l, r = 2 * i + 1, 2 * i + 2

    if l < n and arr[l] > arr[largest]:
        largest = l
    if r < n and arr[r] > arr[largest]:
        largest = r

    if largest != i:
        arr[i], arr[largest] = arr[largest], arr[i]
        heapify(arr, n, largest)

def heap_sort(arr: list) -> None:
    n = len(arr)

    for i in range(n // 2 - 1, -1, -1):
        heapify(arr, n, i)

    for i in range(n - 1, 0, -1):
        arr[0], arr[i] = arr[i], arr[0]  
        heapify(arr, i, 0)    


# კვანძის წაშლა ორობითი ძებნის ხიდან
def get_successor(root: "Node") -> "Node":
    curr = root.right
    while curr and curr.left:
        curr = curr.left
    return curr

def delete_node(root: "Node", key) -> "Node":
    if root is None:
        return root

    if root.data > key:
        root.left = delete_node(root.left, key)
    elif root.data < key:
        root.right = delete_node(root.right, key)
    else:
        if root.left is None:
            return root.right         
        if root.right is None:
            return root.left          

        succ = get_successor(root)
        root.data = succ.data
        root.right = delete_node(root.right, succ.data)

    return root

# ორობითი ძებნის ხის შემოწმება / ვალიდაცია
def maxValue(node):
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
    return isBST(node.left) and isBST(node.right)


#  ორობითი ძებნის ხის შემოწმება / ვალიდაცია დიაპაზონის გამოყენებით
def isBstUtil(node, min_val, max_val):
    if node is None:
        return True
    if node.data < min_val or node.data > max_val:
        return False
    return (isBstUtil(node.left, min_val, node.data - 1) and
            isBstUtil(node.right, node.data + 1, max_val))

def isBST(root):
    return isBstUtil(root, float('-inf'), float('inf'))


# AVL ხეში ელემენტის ჩასმა
class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None
        self.height = 1  


def height(node):
    if not node:
        return 0
    return node.height


def get_balance(node):
    if not node:
        return 0
    return height(node.left) - height(node.right)


def right_rotate(z):
    y = z.left
    T3 = y.right

    y.right = z
    z.left = T3

    z.height = 1 + max(height(z.left), height(z.right))
    y.height = 1 + max(height(y.left), height(y.right))

    return y


def left_rotate(z):
    y = z.right
    T2 = y.left

    y.left = z
    z.right = T2

    z.height = 1 + max(height(z.left), height(z.right))
    y.height = 1 + max(height(y.left), height(y.right))

    return y

def insert(node, key):
    if not node:
        return Node(key)

    if key < node.key:
        node.left = insert(node.left, key)
    elif key > node.key:
        node.right = insert(node.right, key)
    else:
        return node

    node.height = 1 + max(height(node.left), height(node.right))

    balance = get_balance(node)

    if balance > 1 and key < node.left.key:
        return right_rotate(node)

    if balance < -1 and key > node.right.key:
        return left_rotate(node)

    if balance > 1 and key > node.left.key:
        node.left = left_rotate(node.left)
        return right_rotate(node)

    if balance < -1 and key < node.right.key:
        node.right = right_rotate(node.right)
        return left_rotate(node)

    return node
