export default String.raw`
@ SR latch | set reset latch, nor latch
about two crossed gates that remember one bit
words latch, set, reset, nor gate, feedback, bit, memory
line steel w1.2: 14 17, 60 17
line red w1.2: 14 73, 60 73
line red w1.2: 92 23, 146 23
line steel w1.2: 92 67, 146 67
line red w1.2: 112 23, 112 37, 46 53, 46 61, 60 61
line steel w1.2: 112 67, 112 53, 46 37, 46 29, 60 29
ball red: 112 23 1.1
ball steel: 112 67 1.1
svg blue light: M55 11 C71.5 11 81.4 15.8 88 23 C81.4 30.2 71.5 35 55 35 Q64.24 23 55 11 Z
svg blue light: M55 55 C71.5 55 81.4 59.8 88 67 C81.4 74.2 71.5 79 55 79 Q64.24 67 55 55 Z
circle white: 90 23 2.1
circle white: 90 67 2.1
text ink "NOR": 71 23 4.6
text ink "NOR": 71 67 4.6
circle steel light: 11 17 5
text ink "0": 11 17 5
circle coral light: 11 73 5
text ink "1": 11 73 5
circle coral light: 149 23 5
text ink "1": 149 23 5
circle steel light: 149 67 5
text ink "0": 149 67 5
flow gold: 112 23, 112 37, 46 53, 46 61, 58 61
= Reset input: 22 17
= Set input: 22 73
= Stored bit Q: 130 23
= Opposite of Q: 130 67
= Feedback of Q: 62.5 49
= Feedback of not Q: 62.5 41
= Inverting circle: 90 67

@ Full adder | one bit adder, adder circuit
about adds three bits into a sum and a carry
words full adder, sum, carry, xor gate, and gate, or gate, bit
line red w1.2: 10 12, 38 12
line steel w1.2: 10 24, 38 24
line red w1.2: 10 38, 84 38
line red w1.2: 58 18, 92 18
line red w1.2: 84 38, 84 30, 92 30
line red w1.2: 68 18, 68 48, 88 48
line red w1.2: 76 38, 76 58, 88 58
line red w1.2: 30 12, 30 68, 88 68
line steel w1.2: 22 24, 22 80, 88 80
line steel w1.2: 114 24, 150 24
line red w1.2: 106 53, 116 53, 116 60, 124 60
line steel w1.2: 106 74, 116 74, 116 69, 124 69
line red w1.2: 141 64.5, 150 64.5
ball red: 84 38 1.1
ball red: 68 18 1.1
ball red: 76 38 1.1
ball red: 30 12 1.1
ball steel: 22 24 1.1
svg gold light: M37 9 C48 9 54.6 12.6 59 18 C54.6 23.4 48 27 37 27 Q43.16 18 37 9 Z
svg ink w.5 open: M34.6 9 Q40.76 18 34.6 27
svg gold light: M91 15 C102.5 15 109.4 18.6 114 24 C109.4 29.4 102.5 33 91 33 Q97.44 24 91 15 Z
svg ink w.5 open: M88.6 15 Q95.04 24 88.6 33
svg blue light: M88 45 H98 A8 8 0 0 1 98 61 H88 Z
svg blue light: M88 66 H98 A8 8 0 0 1 98 82 H88 Z
svg green light: M121 56 C131.5 56 137.8 59.4 142 64.5 C137.8 69.6 131.5 73 121 73 Q126.88 64.5 121 56 Z
text ink "XOR": 48 18 4
text ink "XOR": 103 24 4
text ink "AND": 95.5 53 4
text ink "AND": 95.5 74 4
text ink "OR": 131.5 64.5 4
circle coral light: 7 12 4.4
text ink "1": 7 12 4.6
circle steel light: 7 24 4.4
text ink "0": 7 24 4.6
circle coral light: 7 38 4.4
text ink "1": 7 38 4.6
circle steel light: 153 24 4.4
text ink "0": 153 24 4.6
circle coral light: 153 64.5 4.4
text ink "1": 153 64.5 4.6
= Bit A: 3.4 12
= Bit B: 3.4 24
= Carry in: 3.4 38
= Sum: 156.6 24
= Carry out: 156.6 64.5

@ SRAM cell | six transistor cell, 6t sram, static ram
about six transistors hold one bit without refreshing
words sram, transistor, inverter, word line, bit line, cache
line coral w1.6: 8 6, 152 6
line blue w2: 18 12, 18 86
line blue w2: 142 12, 142 86
line red w1.4: 50 16, 110 16
line ink w1.4: 50 82, 110 82
line ink w.9: 60 16, 60 25
line ink w.9: 60 35, 60 63
line ink w.9: 60 73, 60 82
line ink w1.4: 60 25, 60 35
line coral w1.4: 62.4 25.6, 62.4 34.4
circle white: 64.2 30 1.3
line ink w1.4: 60 63, 60 73
line green w1.4: 62.4 63.6, 62.4 72.4
line ink w.9: 65.5 30, 71 30, 71 68, 62.4 68
line ink w.9: 100 16, 100 25
line ink w.9: 100 35, 100 63
line ink w.9: 100 73, 100 82
line ink w1.4: 100 25, 100 35
line coral w1.4: 97.6 25.6, 97.6 34.4
circle white: 95.8 30 1.3
line ink w1.4: 100 63, 100 73
line green w1.4: 97.6 63.6, 97.6 72.4
line ink w.9: 94.5 30, 89 30, 89 68, 97.6 68
line ink w.9: 60 44, 89 44
line ink w.9: 100 54, 71 54
ball ink: 60 44 1.1
ball ink: 89 44 1.1
ball ink: 100 54 1.1
ball ink: 71 54 1.1
line ink w.9: 18 49, 31 49
line ink w.9: 41 49, 60 49
line ink w1.4: 31 49, 41 49
line green w1.4: 31.6 46.6, 40.4 46.6
line coral w.9: 36 46.6, 36 6
ball coral: 36 6 1.2
ball blue: 18 49 1.3
ball ink: 60 49 1.1
line ink w.9: 142 49, 129 49
line ink w.9: 119 49, 100 49
line ink w1.4: 119 49, 129 49
line green w1.4: 119.6 46.6, 128.4 46.6
line coral w.9: 124 46.6, 124 6
ball coral: 124 6 1.2
ball blue: 142 49 1.3
ball ink: 100 49 1.1
circle coral light: 52 41 4
text ink "1": 52 41 4.4
circle steel light: 108 41 4
text ink "0": 108 41 4.4
= Word line: 130 6
= Bit line: 18 72
= Opposite bit line: 142 72
= Power: 106 16
= Ground: 106 82
= Access transistor: 33 49
= Pull-up transistor: 100 28
= Pull-down transistor: 100 66
= Cross coupling: 66 44

@ Set associative cache | two way cache, cache mapping
about an address picks a set, then both tags are compared
words cache, set, way, tag, offset, hit, block
box violet light: 36 4 32 10 0.6
text ink "1011": 52 9 5
box gold light: 68 4 20 10 0.6
text ink "11": 78 9 5
box green light: 88 4 20 10 0.6
text ink "01": 98 9 5
box cream: 18 28 18 9 0
text ink "0110": 27 32.5 4
box cell: 36 28 9 9 0
box cell: 45 28 9 9 0
box cell: 54 28 9 9 0
box cell: 63 28 9 9 0
box cream: 18 37 18 9 0
text ink "0001": 27 41.5 4
box cell: 36 37 9 9 0
box cell: 45 37 9 9 0
box cell: 54 37 9 9 0
box cell: 63 37 9 9 0
box cream: 18 46 18 9 0
text ink "1000": 27 50.5 4
box cell: 36 46 9 9 0
box cell: 45 46 9 9 0
box cell: 54 46 9 9 0
box cell: 63 46 9 9 0
box gold light: 18 55 18 9 0
text ink "1101": 27 59.5 4
box gold pale: 36 55 9 9 0
box gold pale: 45 55 9 9 0
box gold pale: 54 55 9 9 0
box gold pale: 63 55 9 9 0
circle coral light: 27 76 5
text ink "=": 27 76 5.4
line coral w1: 27 64, 27 71
box cream: 86 28 18 9 0
text ink "1100": 95 32.5 4
box cell: 104 28 9 9 0
box cell: 113 28 9 9 0
box cell: 122 28 9 9 0
box cell: 131 28 9 9 0
box cream: 86 37 18 9 0
text ink "0111": 95 41.5 4
box cell: 104 37 9 9 0
box cell: 113 37 9 9 0
box cell: 122 37 9 9 0
box cell: 131 37 9 9 0
box cream: 86 46 18 9 0
text ink "0010": 95 50.5 4
box cell: 104 46 9 9 0
box cell: 113 46 9 9 0
box cell: 122 46 9 9 0
box cell: 131 46 9 9 0
box gold light: 86 55 18 9 0
text ink "1011": 95 59.5 4
box gold pale: 104 55 9 9 0
box green: 113 55 9 9 0
box gold pale: 122 55 9 9 0
box gold pale: 131 55 9 9 0
circle green light: 95 76 5
text ink "=": 95 76 5.4
line green w1: 95 64, 95 71
arrow gold w1.1: 78 14, 78 59.5, 73 59.5
arrow gold w1.1: 78 59.5, 85 59.5
line violet w1: 44 14, 44 20, 10 20, 10 76, 22 76
line violet w1: 44 84, 44 84
line violet w1: 10 76, 10 85, 80 85, 80 76, 90 76
ball violet: 10 76 1.1
arrow green w1.1: 100 76, 144 76
arrow green w1.1: 117.5 64, 117.5 69, 144 69
= Tag bits: 40 9
= Set number: 72 9
= Byte offset: 104 9
= Way 0: 18 32
= Way 1: 140 32
= Chosen set: 58 59.5
= Not equal: 23 78
= Equal, a hit: 130 76
= Wanted byte: 117.5 58

@ Process memory layout | program address space, stack and heap segments
about one running program from high to low addresses
words stack, heap, address space, segment, static data, program code
box grey pale: 44 2 72 86 1
box coral light: 44 2 72 8 0.4
box blue light: 46 11.4 68 5.8 0.6
text ink "main": 80 14.3 3.8
box blue light: 46 17.8 68 5.8 0.6
text ink "load": 80 20.7 3.8
box blue light: 46 24.2 68 5.8 0.6
text ink "parse": 80 27.1 3.8
arrow blue w1.1: 80 32, 80 42
arrow green w1.1: 80 54, 80 44.5
box green light: 46 55 14 9 0.5
box white: 61 55 9 9 0.5
box green light: 71 55 20 9 0.5
box white: 92 55 8 9 0.5
box green light: 101 55 13 9 0.5
box gold pale: 44 66 72 6 0.3
box gold light: 44 72 72 6 0.3
line gold w.3: 50 72, 50 78
line gold w.3: 56 72, 56 78
line gold w.3: 62 72, 62 78
line gold w.3: 68 72, 68 78
line gold w.3: 74 72, 74 78
line gold w.3: 80 72, 80 78
line gold w.3: 86 72, 86 78
line gold w.3: 92 72, 92 78
line gold w.3: 98 72, 98 78
line gold w.3: 104 72, 104 78
line gold w.3: 110 72, 110 78
box violet pale: 44 78 72 10 0.3
line violet w.9: 48 80.6, 86 80.6
line violet w.9: 48 83, 100 83
line violet w.9: 48 85.4, 78 85.4
arrow grey w1: 36 86, 36 4
= Addresses rise: 36 30
= Kernel space: 104 6
= Stack frames: 104 15
= Stack grows down: 80 35
= Heap grows up: 80 51
= Allocated block: 80 60
= Freed block: 65 60
= Uninitialised data: 104 69
= Initialised data: 104 75
= Program code: 90 83

@ Binary search tree | ordered binary tree, bst
about smaller keys go left and larger keys go right
words root, node, leaf, key, search path, height
line grey w1: 80 10, 40 32
line grey w1: 40 32, 20 55
line grey w1: 20 55, 10 78
line grey w1: 20 55, 30 78
line grey w1: 40 32, 60 55
line grey w1: 60 55, 50 78
line grey w1: 60 55, 70 78
line coral w1.8: 80 10, 120 32
line coral w1.8: 120 32, 100 55
line coral w1.8: 100 55, 90 78
line grey w1: 100 55, 110 78
line grey w1: 120 32, 140 55
line grey w1: 140 55, 130 78
line grey w1: 140 55, 150 78
circle green pale: 10 78 5
text ink "5": 10 78 4.2
circle blue pale: 20 55 5
text ink "12": 20 55 4.2
circle green pale: 30 78 5
text ink "18": 30 78 4.2
circle blue pale: 40 32 5
text ink "23": 40 32 4.2
circle green pale: 50 78 5
text ink "27": 50 78 4.2
circle blue pale: 60 55 5
text ink "31": 60 55 4.2
circle green pale: 70 78 5
text ink "36": 70 78 4.2
circle gold light: 80 10 5
text ink "42": 80 10 4.2
circle coral light: 90 78 5
text ink "47": 90 78 4.2
circle gold light: 100 55 5
text ink "53": 100 55 4.2
circle green pale: 110 78 5
text ink "58": 110 78 4.2
circle gold light: 120 32 5
text ink "64": 120 32 4.2
circle green pale: 130 78 5
text ink "71": 130 78 4.2
circle blue pale: 140 55 5
text ink "79": 140 55 4.2
circle green pale: 150 78 5
text ink "86": 150 78 4.2
flow gold: 86.13 13.37, 113.87 28.63
flow gold: 115.41 37.28, 104.59 49.72
flow gold: 97.21 61.42, 92.79 71.58
= Root: 80 6
= Smaller keys: 58 22.1
= Larger keys: 104.8 23.64
= Leaf: 10 81
= Key found: 90 82 bottom
= Parent: 17 52
= Right child: 150 81

@ Skip list | layered linked list
about express lanes over a sorted list shorten the search
words skip list, level, pointer, node, key, search, probability
arrow grey w.8: 14 72, 19.4 72
arrow grey w.8: 28 72, 33.4 72
arrow grey w.8: 42 72, 47.4 72
arrow grey w.8: 56 72, 61.4 72
arrow grey w.8: 70 72, 75.4 72
arrow grey w.8: 84 72, 89.4 72
arrow grey w.8: 98 72, 103.4 72
arrow grey w.8: 112 72, 117.4 72
arrow grey w.8: 126 72, 131.4 72
arrow grey w.8: 14 56, 33.4 56
arrow grey w.8: 42 56, 61.4 56
arrow grey w.8: 70 56, 89.4 56
arrow grey w.8: 98 56, 117.4 56
arrow grey w.8: 126 56, 131.4 56
arrow grey w.8: 14 40, 61.4 40
arrow grey w.8: 70 40, 89.4 40
arrow grey w.8: 98 40, 131.4 40
arrow grey w.8: 14 24, 61.4 24
arrow grey w.8: 70 24, 131.4 24
box stone light: 6 19.5 8 57 1
line grey w.4: 6 64, 14 64
line grey w.4: 6 48, 14 48
line grey w.4: 6 32, 14 32
box blue pale: 20 67.5 8 9 1
text ink "3": 24 72 4.4
box blue pale: 34 51.5 8 25 1
line grey w.4: 34 64, 42 64
text ink "7": 38 72 4.4
box blue pale: 48 67.5 8 9 1
text ink "12": 52 72 4.4
box gold light: 62 19.5 8 57 1
line grey w.4: 62 64, 70 64
line grey w.4: 62 48, 70 48
line grey w.4: 62 32, 70 32
text ink "19": 66 72 4.4
box blue pale: 76 67.5 8 9 1
text ink "26": 80 72 4.4
box gold light: 90 35.5 8 41 1
line grey w.4: 90 64, 98 64
line grey w.4: 90 48, 98 48
text ink "31": 94 72 4.4
box coral light: 104 67.5 8 9 1
text ink "38": 108 72 4.4
box blue pale: 118 51.5 8 25 1
line grey w.4: 118 64, 126 64
text ink "44": 122 72 4.4
box stone light: 132 19.5 8 57 1
line grey w.4: 132 64, 140 64
line grey w.4: 132 48, 140 48
line grey w.4: 132 32, 140 32
line coral w1.3: 10 24, 66 24, 66 40, 94 40, 94 66
arrow coral w1.3: 98 72, 103.4 72
flow gold: 10 24, 66 24, 66 40, 94 40, 94 66
= Head: 10 56
= Fast lane: 38 24
= Full sorted list: 31 72
= Tall node: 66 21
= Search drops a level: 94 56
= Key found: 108 75.5 bottom
= End marker: 136 56

@ Packet encapsulation | protocol headers, data encapsulation
about each layer wraps the message in its own header
words packet, header, segment, frame, payload, protocol, layer
step Message
box blue light: 92 4 44 11 0.5
text ink "data": 114 9.5 4.4
step Segment
line grey w.5 dash: 92 15, 92 23
line grey w.5 dash: 136 15, 136 23
box gold light: 72 23 20 11 0.5
text ink "TCP": 82 28.5 4.4
box blue light: 92 23 44 11 0.5
text ink "data": 114 28.5 4.4
step Packet
line grey w.5 dash: 72 34, 72 42
line grey w.5 dash: 136 34, 136 42
box green light: 52 42 20 11 0.5
text ink "IP": 62 47.5 4.4
box gold light: 72 42 20 11 0.5
text ink "TCP": 82 47.5 4.4
box blue light: 92 42 44 11 0.5
text ink "data": 114 47.5 4.4
step Frame
line grey w.5 dash: 52 53, 52 61
line grey w.5 dash: 136 53, 136 61
box violet light: 32 61 20 11 0.5
text ink "MAC": 42 66.5 4.4
box green light: 52 61 20 11 0.5
text ink "IP": 62 66.5 4.4
box gold light: 72 61 20 11 0.5
text ink "TCP": 82 66.5 4.4
box blue light: 92 61 44 11 0.5
text ink "data": 114 66.5 4.4
box violet light: 136 61 14 11 0.5
text ink "FCS": 143 66.5 4
line red w.9: 32 79, 36.21 79, 36.21 87, 40.43 87, 40.43 79, 44.64 79, 44.64 79, 48.86 79, 48.86 87, 53.07 87, 53.07 87, 57.29 87, 57.29 79, 61.5 79, 61.5 79, 65.71 79, 65.71 79, 69.93 79, 69.93 87, 74.14 87, 74.14 87, 78.36 87, 78.36 87, 82.57 87, 82.57 79, 86.79 79, 86.79 87, 91 87, 91 79, 95.21 79, 95.21 79, 99.43 79, 99.43 87, 103.64 87, 103.64 79, 107.86 79, 107.86 87, 112.07 87, 112.07 87, 116.29 87, 116.29 79, 120.5 79, 120.5 79, 124.71 79, 124.71 87, 128.93 87, 128.93 79, 133.14 79, 133.14 87, 137.36 87, 137.36 79, 141.57 79, 141.57 79, 145.79 79, 145.79 87, 150 87
= Message: 120 6
= Ports, sequence number: 76 25
= Source, destination IP: 56 44
= Hardware addresses: 36 63
= Error check: 146 63
= Bits on the wire: 140 83

@ Network topologies | bus ring star mesh and tree networks
about six ways to wire computers together
words topology, node, link, bus, ring, star, mesh, tree
line coral w1.8: 6 22, 50 22
line grey w1.1: 12 22, 12 10
ball blue: 12 10 2.9
line grey w1.1: 28 22, 28 10
ball blue: 28 10 2.9
line grey w1.1: 44 22, 44 10
ball blue: 44 10 2.9
line grey w1.1: 20 22, 20 34
ball blue: 20 34 2.9
line grey w1.1: 36 22, 36 34
ball blue: 36 34 2.9
circle grey open w1.1: 80 22 17
ball blue: 80 5 2.9
ball blue: 94.72 13.5 2.9
ball blue: 94.72 30.5 2.9
ball blue: 80 39 2.9
ball blue: 65.28 30.5 2.9
ball blue: 65.28 13.5 2.9
line grey w1.1: 132 22, 132 5
line grey w1.1: 132 22, 146.72 13.5
line grey w1.1: 132 22, 146.72 30.5
line grey w1.1: 132 22, 132 39
line grey w1.1: 132 22, 117.28 30.5
line grey w1.1: 132 22, 117.28 13.5
ball blue: 132 5 2.9
ball blue: 146.72 13.5 2.9
ball blue: 146.72 30.5 2.9
ball blue: 132 39 2.9
ball blue: 117.28 30.5 2.9
ball blue: 117.28 13.5 2.9
box gold: 127.5 19 9 6 1
line grey w1.1: 28 50, 15 65
line grey w1.1: 28 50, 41 65
line grey w1.1: 15 65, 8 80
line grey w1.1: 15 65, 21 80
line grey w1.1: 41 65, 35 80
line grey w1.1: 41 65, 48 80
ball gold: 28 50 2.9
ball green: 15 65 2.9
ball green: 41 65 2.9
ball blue: 8 80 2.9
ball blue: 21 80 2.9
ball blue: 35 80 2.9
ball blue: 48 80 2.9
line grey w1.1: 80 49, 96.17 60.75
line grey w1.1: 80 49, 89.99 79.75
line grey w1.1: 80 49, 70.01 79.75
line grey w1.1: 80 49, 63.83 60.75
line grey w1.1: 96.17 60.75, 89.99 79.75
line grey w1.1: 96.17 60.75, 70.01 79.75
line grey w1.1: 96.17 60.75, 63.83 60.75
line grey w1.1: 89.99 79.75, 70.01 79.75
line grey w1.1: 89.99 79.75, 63.83 60.75
line grey w1.1: 70.01 79.75, 63.83 60.75
ball blue: 80 49 2.9
ball blue: 96.17 60.75 2.9
ball blue: 89.99 79.75 2.9
ball blue: 70.01 79.75 2.9
ball blue: 63.83 60.75 2.9
line grey w1.1: 132 49, 146.72 57.5
line grey w1.1: 146.72 57.5, 146.72 74.5
line grey w1.1: 146.72 74.5, 132 83
line grey w1.1: 132 83, 117.28 74.5
line grey w1.1: 117.28 74.5, 117.28 57.5
line grey w1.1: 117.28 57.5, 132 49
line grey w1.1: 132 49, 132 83
line grey w1.1: 146.72 57.5, 117.28 74.5
ball blue: 132 49 2.9
ball blue: 146.72 57.5 2.9
ball blue: 146.72 74.5 2.9
ball blue: 132 83 2.9
ball blue: 117.28 74.5 2.9
ball blue: 117.28 57.5 2.9
= Bus: 8 22
= Ring: 80 39 bottom
= Star: 146.79 13.5
= Central switch: 136 22
= Tree: 15 65
= Full mesh: 80 79.75 bottom
= Partial mesh: 146.72 57.5

@ Network address translation | nat, nat router, private and public addresses
about many private devices share one public address
words nat, private address, public address, port, router, table
box blue pale flat: 2 2 62 46 2
box iron: 10 6 16 11 1
box cyan light: 11.2 7.2 13.6 8.4 0.4
poly steel: 8 17, 28 17, 29.5 19.4, 6.5 19.4
box iron: 10 29 16 11 1
box gold light: 11.2 30.2 13.6 8.4 0.4
poly steel: 8 40, 28 40, 29.5 42.4, 6.5 42.4
line cyan w1.2: 30 13, 58 21
line gold w1.2: 30 36, 58 28
box green: 57 18 22 13 1.6
ball cream: 61 27.5 0.8
ball cream: 65 27.5 0.8
ball cream: 69 27.5 0.8
line iron w1: 61 18, 59 9
line iron w1: 75 18, 77 9
line ink w1.2: 79 24.5, 134 24.5
cloud: 106 24.5 12
box steel: 134 10 18 29 1
box iron: 136 12.5 14 4.6 0.4
ball green: 147.6 14.8 0.8
box iron: 136 18.9 14 4.6 0.4
ball green: 147.6 21.2 0.8
box iron: 136 25.3 14 4.6 0.4
ball green: 147.6 27.6 0.8
box iron: 136 31.7 14 4.6 0.4
ball green: 147.6 34 0.8
flow cyan: 30 13, 58 21
flow gold: 30 36, 58 28
flow coral: 79 24.5, 94 24.5
flow coral: 118 24.5, 133 24.5
line grey w.6 dash: 57 31, 26 54
line grey w.6 dash: 79 31, 134 54
box green pale: 26 54 54 9 0
box green pale: 80 54 54 9 0
text ink "inside": 53 58.5 4.2
text ink "outside": 107 58.5 4.2
box cyan pale: 26 63 54 10 0
box cyan pale: 80 63 54 10 0
text ink "192.168.1.10 : 5001": 53 68 4
text ink "203.0.113.5 : 40001": 107 68 4
box gold pale: 26 73 54 10 0
box gold pale: 80 73 54 10 0
text ink "192.168.1.11 : 5001": 53 78 4
text ink "203.0.113.5 : 40002": 107 78 4
= Private network: 4 24
= Device .10: 9 12
= Device .11: 9 35
= Router: 68 20 top
= Internet: 106 20 top
= Web server: 151 24
= Translation table: 28 82
= One shared address: 132 66
= Different ports: 132 80

@ Onion routing | tor network, layered encryption
about each relay peels off one layer of encryption
words onion routing, relay, encryption, layer, key, privacy
line grey w1.2: 14 28, 50 62, 80 24, 110 62, 146 28
box iron: 5 21 18 12 1
box cell: 6.4 22.4 15.2 9.2 0.4
poly steel: 3 33, 25 33, 26.6 35.6, 1.4 35.6
box steel: 137 16 18 24 1
box iron: 139 18.4 14 4.8 0.4
ball green: 150.6 20.8 0.8
box iron: 139 25 14 4.8 0.4
ball green: 150.6 27.4 0.8
box iron: 139 31.6 14 4.8 0.4
ball green: 150.6 34 0.8
box blue: 39 55 22 14 1.5
ball cream: 43 65.6 0.8
ball cream: 46 65.6 0.8
ball cream: 49 65.6 0.8
circle cream: 55 60.4 2
line cream w1: 53 60.4, 43 60.4, 43 62.6
box gold: 69 17 22 14 1.5
ball cream: 73 27.6 0.8
ball cream: 76 27.6 0.8
ball cream: 79 27.6 0.8
circle cream: 85 22.4 2
line cream w1: 83 22.4, 73 22.4, 73 24.6
box green: 99 55 22 14 1.5
ball cream: 103 65.6 0.8
ball cream: 106 65.6 0.8
ball cream: 109 65.6 0.8
circle cream: 115 60.4 2
line cream w1: 113 60.4, 103 60.4, 103 62.6
circle blue light: 32 45 12
circle gold light: 32 45 9.2
circle green light: 32 45 6.4
box white: 29 42.9 6 4.2 0.4
line ink w.5: 29 42.9, 32 45.6, 35 42.9
circle gold light: 65 43 9.2
circle green light: 65 43 6.4
box white: 62 40.9 6 4.2 0.4
line ink w.5: 62 40.9, 65 43.6, 68 40.9
circle green light: 95 43 6.4
box white: 92 40.9 6 4.2 0.4
line ink w.5: 92 40.9, 95 43.6, 98 40.9
box white: 125 42.9 6 4.2 0.4
line ink w.5: 125 42.9, 128 45.6, 131 42.9
= Sender: 6 28
= Entry relay: 40 66
= Middle relay: 80 17 top
= Exit relay: 120 66
= Destination: 154 28
= Three layers: 22 45
= One layer left: 101 43
= Unwrapped message: 130.6 45

@ Image sensor | camera sensor, bayer filter, cmos sensor
about light passes a lens and a colour filter into silicon
words pixel, photodiode, bayer filter, microlens, silicon, camera
box stone light: 6 42 88 30 0
box concrete: 6 72 88 16 0
svg glass: M6 30 Q17 13 28 30 Z
box green: 6 30 22 9 0
box sand: 6 39 22 3 0
box violet light: 9 45 16 21 3
box copper: 9 76 8 2.4 0.4
box copper: 14 82 14 2.4 0.4
flow green: 12 3, 13 22, 15.5 45, 17 60
flow green: 22 3, 21 22, 18.5 45, 17 60
svg glass: M28 30 Q39 13 50 30 Z
box red: 28 30 22 9 0
box sand: 28 39 22 3 0
box violet light: 31 45 16 21 3
box iron: 27.2 42 1.6 30 0
box copper: 31 76 8 2.4 0.4
box copper: 36 82 14 2.4 0.4
flow red: 34 3, 35 22, 37.5 45, 39 60
flow red: 44 3, 43 22, 40.5 45, 39 60
svg glass: M50 30 Q61 13 72 30 Z
box green: 50 30 22 9 0
box sand: 50 39 22 3 0
box violet light: 53 45 16 21 3
box iron: 49.2 42 1.6 30 0
box copper: 53 76 8 2.4 0.4
box copper: 58 82 14 2.4 0.4
flow green: 56 3, 57 22, 59.5 45, 61 60
flow green: 66 3, 65 22, 62.5 45, 61 60
svg glass: M72 30 Q83 13 94 30 Z
box red: 72 30 22 9 0
box sand: 72 39 22 3 0
box violet light: 75 45 16 21 3
box iron: 71.2 42 1.6 30 0
box copper: 75 76 8 2.4 0.4
box copper: 80 82 14 2.4 0.4
flow red: 78 3, 79 22, 81.5 45, 83 60
flow red: 88 3, 87 22, 84.5 45, 83 60
box green: 108 20 8 8 0
box red: 116 20 8 8 0
box green: 124 20 8 8 0
box red: 132 20 8 8 0
box green: 140 20 8 8 0
box red: 148 20 8 8 0
box blue: 108 28 8 8 0
box green: 116 28 8 8 0
box blue: 124 28 8 8 0
box green: 132 28 8 8 0
box blue: 140 28 8 8 0
box green: 148 28 8 8 0
box green: 108 36 8 8 0
box red: 116 36 8 8 0
box green: 124 36 8 8 0
box red: 132 36 8 8 0
box green: 140 36 8 8 0
box red: 148 36 8 8 0
box blue: 108 44 8 8 0
box green: 116 44 8 8 0
box blue: 124 44 8 8 0
box green: 132 44 8 8 0
box blue: 140 44 8 8 0
box green: 148 44 8 8 0
box green: 108 52 8 8 0
box red: 116 52 8 8 0
box green: 124 52 8 8 0
box red: 132 52 8 8 0
box green: 140 52 8 8 0
box red: 148 52 8 8 0
box blue: 108 60 8 8 0
box green: 116 60 8 8 0
box blue: 124 60 8 8 0
box green: 132 60 8 8 0
box blue: 140 60 8 8 0
box green: 148 60 8 8 0
box ink w1.1 open: 108 20 48 48 0
box white w1.2 open: 124 36 16 16 0
= Microlens: 10 27
= Colour filter: 9 35
= Photodiode: 12 55
= Isolating wall: 27.9 68
= Metal wiring: 13 77
= Filter seen from above: 154 26
= Two greens, one red, one blue: 139 48

@ Quadtree | quad tree, spatial index
about a crowded square splits into four until each holds one point
words quadtree, quadrant, node, leaf, spatial index, point
box blue pale flat: 6 4 40 40 0
box coral pale flat: 46 4 20 20 0
box coral pale flat: 66 4 20 20 0
box coral pale flat: 46 24 10 10 0
box coral pale flat: 56 24 10 10 0
box coral pale flat: 46 34 10 10 0
box coral pale flat: 56 34 10 10 0
box coral pale flat: 66 24 20 20 0
box green pale flat: 6 44 40 40 0
box gold pale flat: 46 44 20 20 0
box gold pale flat: 66 44 20 20 0
box gold pale flat: 46 64 20 20 0
box gold pale flat: 66 64 20 20 0
line ink w0.6: 56 24, 56 44
line ink w0.6: 46 34, 66 34
line ink w0.9: 66 4, 66 44
line ink w0.9: 46 24, 86 24
line ink w0.9: 66 44, 66 84
line ink w0.9: 46 64, 86 64
line ink w1.3: 46 4, 46 84
line ink w1.3: 6 44, 86 44
box ink w1.4 open: 6 4 80 80 0
ball ink: 20 26 1.6
ball ink: 58 14 1.6
ball ink: 76 10 1.6
ball ink: 51 39 1.6
ball ink: 61 39 1.6
ball ink: 78 38 1.6
ball ink: 32 70 1.6
ball ink: 56 52 1.6
ball ink: 80 78 1.6
line grey w.7: 122.88 12, 94 33
line grey w.7: 122.88 12, 116 33
line grey w.7: 122.88 12, 138 33
line grey w.7: 122.88 12, 151.75 33
line grey w.7: 116 33, 99.5 54
line grey w.7: 116 33, 105 54
line grey w.7: 116 33, 118.75 54
line grey w.7: 116 33, 132.5 54
line grey w.7: 118.75 54, 110.5 75
line grey w.7: 118.75 54, 116 75
line grey w.7: 118.75 54, 121.5 75
line grey w.7: 118.75 54, 127 75
line grey w.7: 151.75 33, 143.5 54
line grey w.7: 151.75 33, 149 54
line grey w.7: 151.75 33, 154.5 54
line grey w.7: 151.75 33, 160 54
ball iron: 122.88 12 2.4
box blue: 92.1 31.1 3.8 3.8 0.5
ball coral: 116 33 2.4
box coral: 97.6 52.1 3.8 3.8 0.5
box coral: 103.1 52.1 3.8 3.8 0.5
ball coral: 118.75 54 2.4
box white: 108.6 73.1 3.8 3.8 0.5
box white: 114.1 73.1 3.8 3.8 0.5
box coral: 119.6 73.1 3.8 3.8 0.5
box coral: 125.1 73.1 3.8 3.8 0.5
box coral: 130.6 52.1 3.8 3.8 0.5
box green: 136.1 31.1 3.8 3.8 0.5
ball gold: 151.75 33 2.4
box gold: 141.6 52.1 3.8 3.8 0.5
box white: 147.1 52.1 3.8 3.8 0.5
box white: 152.6 52.1 3.8 3.8 0.5
box gold: 158.1 52.1 3.8 3.8 0.5
= Whole square, the root: 122.88 12
= Undivided quarter: 12 12
= Split again: 66 24
= Smallest square: 49 31.5
= Leaf with a point: 160 54
= Empty leaf: 154.5 54 bottom
= Point: 20 26

@ FinFET in 3D | finfet, fin field effect transistor
about the gate wraps three sides of a silicon fin
words transistor, fin, gate, source, drain, oxide, silicon
view 32 24
floor
box steel: 0 0 0 5 3.4 .7
box cyan light: 0 0 .7 5 3.4 .5
box green: -1.6 0 .7 1.8 .5 1.6
box coral: 0 0 .7 1.4 .5 1.6
box green: 1.6 0 .7 1.8 .5 1.6
box gold: 0 0 1.2 1 .68 1.2
box violet clear: 0 0 1.2 .94 2.6 1.75
= Silicon base: 1.2 -1.7 .35
= Insulating oxide: -2 -1.7 .95
= Source: -1.9 -.25 1.8
= Drain: 1.9 -.25 1.8
= Gate on three sides: 0 -1.3 2.6
= Thin gate oxide: 0 -.34 1.9
= Channel in the fin: .6 -.25 1.9

@ U-Net | unet, segmentation network
about shrinks an image, then grows it back with shortcuts
words u-net, encoder, decoder, skip connection, channels, segmentation
arrow grey w.9 dash: 11 12, 148.6 12
arrow coral w1: 10 19.4, 25 19.4, 25 26.2
line green w1: 135 27, 135 19.4
arrow green w1: 135 19.4, 149.2 19.4
arrow grey w.9 dash: 30 33.75, 129.6 33.75
arrow coral w1: 29 39.3, 43.5 39.3, 43.5 45.2
line green w1: 116.5 46, 116.5 39.3
arrow green w1: 116.5 39.3, 130.2 39.3
arrow grey w.9 dash: 50 50.95, 109.6 50.95
arrow coral w1: 49 55.02, 61 55.02, 61 60.2
line green w1: 99 61, 99 55.02
arrow green w1: 99 55.02, 110.2 55.02
arrow grey w.9 dash: 69 64.6, 90.6 64.6
arrow coral w1: 68 67.56, 80 67.56, 80 73.2
line green w1: 80 74, 80 67.56
arrow green w1: 80 67.56, 91.2 67.56
box blue light: 4 3 3 20 0.4
box blue: 7 3 3 20 0.4
text ink "64": 7 26 3.6
box gold light: 150 3 3 20 0.4
box gold: 153 3 3 20 0.4
text ink "64": 153 26 3.6
box blue light: 21 27 4 15 0.4
box blue: 25 27 4 15 0.4
text ink "128": 25 45 3.6
box gold light: 131 27 4 15 0.4
box gold: 135 27 4 15 0.4
text ink "128": 135 45 3.6
box blue light: 38 46 5.5 11 0.4
box blue: 43.5 46 5.5 11 0.4
text ink "256": 43.5 60 3.6
box gold light: 111 46 5.5 11 0.4
box gold: 116.5 46 5.5 11 0.4
text ink "256": 116.5 60 3.6
box blue light: 54 61 7 8 0.4
box blue: 61 61 7 8 0.4
text ink "512": 61 72 3.6
box gold light: 92 61 7 8 0.4
box gold: 99 61 7 8 0.4
text ink "512": 99 72 3.6
box violet light: 71 74 9 6 0.4
box violet: 80 74 9 6 0.4
text ink "1024": 80 83 3.6
= Shrinking path: 5 8
= Growing path: 155 8
= Skip connection: 112 12 top
= Halve the size: 25 23.5
= Double the size: 135 23.5
= Bottleneck: 87 77
= Stack of channels: 119.25 53

@ Max pooling | pooling layer, subsampling
about keeps only the largest number in each block
words pooling, stride, window, feature map, downsampling
box blue pale: 8 7 19 19 0
text ink "1": 17.5 16.5 7
box blue pale: 27 7 19 19 0
text ink "3": 36.5 16.5 7
box blue pale: 8 26 19 19 0
text ink "5": 17.5 35.5 7
box blue: 27 26 19 19 0
text ink "6": 36.5 35.5 7
box coral pale: 46 7 19 19 0
text ink "2": 55.5 16.5 7
box coral: 65 7 19 19 0
text ink "9": 74.5 16.5 7
box coral pale: 46 26 19 19 0
text ink "1": 55.5 35.5 7
box coral pale: 65 26 19 19 0
text ink "4": 74.5 35.5 7
box green: 8 45 19 19 0
text ink "7": 17.5 54.5 7
box green pale: 27 45 19 19 0
text ink "2": 36.5 54.5 7
box green pale: 8 64 19 19 0
text ink "0": 17.5 73.5 7
box green pale: 27 64 19 19 0
text ink "4": 36.5 73.5 7
box gold: 46 45 19 19 0
text ink "8": 55.5 54.5 7
box gold pale: 65 45 19 19 0
text ink "3": 74.5 54.5 7
box gold pale: 46 64 19 19 0
text ink "5": 55.5 73.5 7
box gold pale: 65 64 19 19 0
text ink "6": 74.5 73.5 7
box ink w1.1 open: 8 7 38 38 0
box ink w1.1 open: 46 7 38 38 0
box ink w1.1 open: 8 45 38 38 0
box ink w1.1 open: 46 45 38 38 0
box blue: 110 26 19 19 0
text ink "6": 119.5 35.5 7
box coral: 129 26 19 19 0
text ink "9": 138.5 35.5 7
box green: 110 45 19 19 0
text ink "7": 119.5 54.5 7
box gold: 129 45 19 19 0
text ink "8": 138.5 54.5 7
arrow ink w1.4: 88 45, 106 45
= Two by two window: 9 26
= Largest value: 80.5 12
= Next block, stride 2: 57.4 80 bottom
= Pooled map: 146 38

@ LSTM cell | long short term memory, lstm
about three gates decide what to forget, store and show
words lstm, gate, cell state, hidden state, sigmoid, tanh
box cream: 24 8 112 72 5
arrow coral w1.8: 6 20, 154 20
line ink w1: 6 72, 108 72
line ink w1: 34 88, 34 72
line ink w1: 46 72, 46 24
line ink w1: 64 72, 64 40, 80 40
line ink w1: 84 72, 84 24
line ink w1: 108 72, 108 48, 120 48
line ink w1: 124 20, 124 72
arrow ink w1: 124 72, 154 72
ball ink: 34 72 1
ball ink: 46 72 1
ball ink: 64 72 1
ball ink: 84 72 1
ball coral: 124 20 1.2
box gold light: 40 52.5 12 9 1
text ink "σ": 46 57 5.4
box gold light: 58 52.5 12 9 1
text ink "σ": 64 57 5.4
box green light: 78 52.5 12 9 1
text ink "tanh": 84 57 4
box gold light: 102 52.5 12 9 1
text ink "σ": 108 57 5.4
box green light: 118 28.5 12 9 1
text ink "tanh": 124 33 4
circle violet light: 46 20 4.4
text ink "×": 46 20 5.6
circle violet light: 84 20 4.4
text ink "+": 84 20 5.6
circle violet light: 84 40 4.4
text ink "×": 84 40 5.6
circle violet light: 124 48 4.4
text ink "×": 124 48 5.6
= Old cell state: 12 20
= Old hidden state: 12 72
= New input: 34 85
= Forget gate: 42 60
= Input gate: 64 61.5 bottom
= Candidate values: 84 61.5 bottom
= Output gate: 112 60
= New cell state: 148 20
= New hidden state: 148 72

@ Keyboard matrix | key matrix, keyboard scanning
about scanning columns finds which key joins two wires
words keyboard, matrix, row, column, switch, scan, controller
line steel w1.1: 24 3, 24 73
line steel w1.1: 45 3, 45 73
line red w1.5: 66 3, 66 73
line steel w1.1: 87 3, 87 73
line steel w1.1: 108 3, 108 73
line steel w1.1: 13 12, 138 12, 138 85, 116 85
line red w1.5: 13 32, 132 32, 132 81.4, 116 81.4
line steel w1.1: 13 52, 126 52, 126 77.8, 116 77.8
box white: 17.4 5.4 13.2 13.2 2
text ink "Q": 24 12 5.4
box white: 38.4 5.4 13.2 13.2 2
text ink "W": 45 12 5.4
box white: 59.4 5.4 13.2 13.2 2
text ink "E": 66 12 5.4
box white: 80.4 5.4 13.2 13.2 2
text ink "R": 87 12 5.4
box white: 101.4 5.4 13.2 13.2 2
text ink "T": 108 12 5.4
box white: 17.4 25.4 13.2 13.2 2
text ink "A": 24 32 5.4
box white: 38.4 25.4 13.2 13.2 2
text ink "S": 45 32 5.4
box coral light: 59.4 25.4 13.2 13.2 2
text ink "D": 66 32 5.4
box white: 80.4 25.4 13.2 13.2 2
text ink "F": 87 32 5.4
box white: 101.4 25.4 13.2 13.2 2
text ink "G": 108 32 5.4
box white: 17.4 45.4 13.2 13.2 2
text ink "Z": 24 52 5.4
box white: 38.4 45.4 13.2 13.2 2
text ink "X": 45 52 5.4
box white: 59.4 45.4 13.2 13.2 2
text ink "C": 66 52 5.4
box white: 80.4 45.4 13.2 13.2 2
text ink "V": 87 52 5.4
box white: 101.4 45.4 13.2 13.2 2
text ink "B": 108 52 5.4
box iron: 16 73 100 14 1.5
flow gold: 66 73, 66 39
flow gold: 73 32, 132 32, 132 81.4, 116 81.4
box gold: 22.6 71.6 2.8 2.6 0.3
box gold: 43.6 71.6 2.8 2.6 0.3
box gold: 64.6 71.6 2.8 2.6 0.3
box gold: 85.6 71.6 2.8 2.6 0.3
box gold: 106.6 71.6 2.8 2.6 0.3
box gold: 114.6 84 2.6 2 0.3
box gold: 114.6 80.4 2.6 2 0.3
box gold: 114.6 76.8 2.6 2 0.3
= Pressed key: 61 37
= Row wire: 130 12
= Row now live: 128 32
= Column being tested: 66 62
= Column wire: 24 63
= Controller chip: 22 80

@ Systolic array | matrix multiplication array, tensor processing unit
about numbers march through a grid that multiplies matrices
words systolic array, matrix, multiply, accumulate, processing element
line blue w1: 14 42, 148 42
line coral w1: 76 2, 76 92
line blue w1: 14 62, 148 62
line coral w1: 100 2, 100 92
line blue w1: 14 82, 148 82
line coral w1: 124 2, 124 92
box gold light: 68 35.5 16 13 1.4
text ink "c₁₁": 76 42 5
arrow blue w1: 84 42, 91.4 42
arrow coral w1: 76 48.5, 76 54.9
box gold light: 92 35.5 16 13 1.4
text ink "c₁₂": 100 42 5
arrow blue w1: 108 42, 115.4 42
arrow coral w1: 100 48.5, 100 54.9
box gold light: 116 35.5 16 13 1.4
text ink "c₁₃": 124 42 5
arrow coral w1: 124 48.5, 124 54.9
box gold light: 68 55.5 16 13 1.4
text ink "c₂₁": 76 62 5
arrow blue w1: 84 62, 91.4 62
arrow coral w1: 76 68.5, 76 74.9
box gold light: 92 55.5 16 13 1.4
text ink "c₂₂": 100 62 5
arrow blue w1: 108 62, 115.4 62
arrow coral w1: 100 68.5, 100 74.9
box gold light: 116 55.5 16 13 1.4
text ink "c₂₃": 124 62 5
arrow coral w1: 124 68.5, 124 74.9
box gold light: 68 75.5 16 13 1.4
text ink "c₃₁": 76 82 5
arrow blue w1: 84 82, 91.4 82
box gold light: 92 75.5 16 13 1.4
text ink "c₃₂": 100 82 5
arrow blue w1: 108 82, 115.4 82
box gold light: 116 75.5 16 13 1.4
text ink "c₃₃": 124 82 5
box blue light: 55.4 38.4 9.2 7.2 0.8
text ink "a₁₁": 60 42 4
box coral light: 71.4 25 9.2 6 0.8
text ink "b₁₁": 76 28 4
box blue light: 44.4 38.4 9.2 7.2 0.8
text ink "a₁₂": 49 42 4
box coral light: 71.4 18 9.2 6 0.8
text ink "b₂₁": 76 21 4
box blue light: 33.4 38.4 9.2 7.2 0.8
text ink "a₁₃": 38 42 4
box coral light: 71.4 11 9.2 6 0.8
text ink "b₃₁": 76 14 4
box blue light: 44.4 58.4 9.2 7.2 0.8
text ink "a₂₁": 49 62 4
box coral light: 95.4 18 9.2 6 0.8
text ink "b₁₂": 100 21 4
box blue light: 33.4 58.4 9.2 7.2 0.8
text ink "a₂₂": 38 62 4
box coral light: 95.4 11 9.2 6 0.8
text ink "b₂₂": 100 14 4
box blue light: 22.4 58.4 9.2 7.2 0.8
text ink "a₂₃": 27 62 4
box coral light: 95.4 4 9.2 6 0.8
text ink "b₃₂": 100 7 4
box blue light: 33.4 78.4 9.2 7.2 0.8
text ink "a₃₁": 38 82 4
box coral light: 119.4 11 9.2 6 0.8
text ink "b₁₃": 124 14 4
box blue light: 22.4 78.4 9.2 7.2 0.8
text ink "a₃₂": 27 82 4
box coral light: 119.4 4 9.2 6 0.8
text ink "b₂₃": 124 7 4
box blue light: 11.4 78.4 9.2 7.2 0.8
text ink "a₃₃": 16 82 4
box coral light: 119.4 -3 9.2 6 0.8
text ink "b₃₃": 124 0 4
= Row of A: 14 42
= Delayed one step: 49 65.7
= Delayed two steps: 38 85.7 bottom
= Columns of B: 128 7
= Multiply and add cell: 131 39
= Passes to the right: 112 62
= Passes down: 76 72

@ Inode | index node, unix file structure
about a file record points straight or stepwise to its blocks
words inode, file system, block, pointer, indirect block, metadata
box grey pale: 6 4 32 10.4 0
text ink "owner": 22 9.2 4.2
box grey pale: 6 14.4 32 10.4 0
text ink "size": 22 19.6 4.2
box grey pale: 6 24.8 32 10.4 0
text ink "times": 22 30 4.2
box blue light: 6 35.2 32 10.4 0
text ink "direct": 22 40.4 4.2
box blue light: 6 45.6 32 10.4 0
text ink "direct": 22 50.8 4.2
box blue light: 6 56 32 10.4 0
text ink "direct": 22 61.2 4.2
box gold light: 6 66.4 32 10.4 0
text ink "single": 22 71.6 4.2
box coral light: 6 76.8 32 10.4 0
text ink "double": 22 82 4.2
box ink w1 open: 6 4 32 83.2 0
box green pale: 138 6 13 7.6 0.6
line green w.6: 140 8.4, 149 8.4
line green w.6: 140 10.8, 146 10.8
box green pale: 138 15 13 7.6 0.6
line green w.6: 140 17.4, 149 17.4
line green w.6: 140 19.8, 146 19.8
box green pale: 138 24 13 7.6 0.6
line green w.6: 140 26.4, 149 26.4
line green w.6: 140 28.8, 146 28.8
box green pale: 138 35 13 7.6 0.6
line green w.6: 140 37.4, 149 37.4
line green w.6: 140 39.8, 146 39.8
box green pale: 138 44 13 7.6 0.6
line green w.6: 140 46.4, 149 46.4
line green w.6: 140 48.8, 146 48.8
box green pale: 138 55 13 7.6 0.6
line green w.6: 140 57.4, 149 57.4
line green w.6: 140 59.8, 146 59.8
box green pale: 138 64 13 7.6 0.6
line green w.6: 140 66.4, 149 66.4
line green w.6: 140 68.8, 146 68.8
box green pale: 138 74 13 7.6 0.6
line green w.6: 140 76.4, 149 76.4
line green w.6: 140 78.8, 146 78.8
box green pale: 138 83 13 7.6 0.6
line green w.6: 140 85.4, 149 85.4
line green w.6: 140 87.8, 146 87.8
arrow blue w.9: 38 40.4, 62 40.4, 92 9.8, 137 9.8
arrow blue w.9: 38 50.8, 62 50.8, 92 18.8, 137 18.8
arrow blue w.9: 38 61.2, 62 61.2, 92 27.8, 137 27.8
box gold light: 104 36.5 14 14 0.6
line ink w.4: 104 43.5, 118 43.5
arrow gold w.9: 38 71.6, 62 71.6, 92 43.5, 103.4 43.5
arrow gold w.9: 118 40, 137 38.8
arrow gold w.9: 118 47, 137 47.8
box coral light: 66 66 14 18 0.6
line ink w.4: 66 75, 80 75
arrow coral w.9: 38 82, 54 82, 65.4 75
box coral light: 104 57 14 14 0.6
line ink w.4: 104 64, 118 64
box coral light: 104 76 14 14 0.6
line ink w.4: 104 83, 118 83
arrow coral w.9: 80 70.5, 103.4 64
arrow coral w.9: 80 79.5, 103.4 83
arrow coral w.9: 118 60.5, 137 58.8
arrow coral w.9: 118 67.5, 137 67.8
arrow coral w.9: 118 79.5, 137 77.8
arrow coral w.9: 118 86.5, 137 86.8
= File details: 6 20
= Direct pointers: 6 45
= Block of pointers: 111 36.8
= Two steps away: 73 83.6 bottom
= Data block: 151 28

@ QR code structure | qr code, two dimensional barcode
about fixed patterns guide the camera to the data squares
words qr code, finder pattern, timing pattern, error correction, module
box white: 36 1 88 88 1
box blue flat: 40 5 26.71 3.85 0
box gold pale flat: 70.48 5 3.85 3.85 0
box green pale flat: 74.29 5 3.85 3.85 0
box green flat: 78.1 5 3.85 3.85 0
box green pale flat: 81.9 5 3.85 3.85 0
box green flat: 85.71 5 3.85 3.85 0
box blue flat: 93.33 5 26.71 3.85 0
box blue flat: 40 8.81 3.85 3.85 0
box blue flat: 62.86 8.81 3.85 3.85 0
box gold dark flat: 70.48 8.81 3.85 3.85 0
box green flat: 74.29 8.81 7.66 3.85 0
box green pale flat: 81.9 8.81 7.66 3.85 0
box blue flat: 93.33 8.81 3.85 3.85 0
box blue flat: 116.19 8.81 3.85 3.85 0
box blue flat: 40 12.62 3.85 3.85 0
box blue flat: 47.62 12.62 11.47 3.85 0
box blue flat: 62.86 12.62 3.85 3.85 0
box gold pale flat: 70.48 12.62 3.85 3.85 0
box green pale flat: 74.29 12.62 3.85 3.85 0
box green flat: 78.1 12.62 3.85 3.85 0
box green pale flat: 81.9 12.62 3.85 3.85 0
box green flat: 85.71 12.62 3.85 3.85 0
box blue flat: 93.33 12.62 3.85 3.85 0
box blue flat: 100.95 12.62 11.47 3.85 0
box blue flat: 116.19 12.62 3.85 3.85 0
box blue flat: 40 16.43 3.85 3.85 0
box blue flat: 47.62 16.43 11.47 3.85 0
box blue flat: 62.86 16.43 3.85 3.85 0
box gold pale flat: 70.48 16.43 3.85 3.85 0
box green pale flat: 74.29 16.43 3.85 3.85 0
box green flat: 78.1 16.43 3.85 3.85 0
box green pale flat: 81.9 16.43 3.85 3.85 0
box green flat: 85.71 16.43 3.85 3.85 0
box blue flat: 93.33 16.43 3.85 3.85 0
box blue flat: 100.95 16.43 11.47 3.85 0
box blue flat: 116.19 16.43 3.85 3.85 0
box blue flat: 40 20.24 3.85 3.85 0
box blue flat: 47.62 20.24 11.47 3.85 0
box blue flat: 62.86 20.24 3.85 3.85 0
box gold dark flat: 70.48 20.24 3.85 3.85 0
box green pale flat: 74.29 20.24 3.85 3.85 0
box green flat: 78.1 20.24 3.85 3.85 0
box ink flat: 81.9 20.24 7.66 3.85 0
box blue flat: 93.33 20.24 3.85 3.85 0
box blue flat: 100.95 20.24 11.47 3.85 0
box blue flat: 116.19 20.24 3.85 3.85 0
box blue flat: 40 24.05 3.85 3.85 0
box blue flat: 62.86 24.05 3.85 3.85 0
box gold pale flat: 70.48 24.05 3.85 3.85 0
box green flat: 74.29 24.05 7.66 3.85 0
box ink flat: 81.9 24.05 3.85 3.85 0
box blue flat: 93.33 24.05 3.85 3.85 0
box blue flat: 116.19 24.05 3.85 3.85 0
box blue flat: 40 27.86 26.71 3.85 0
box red flat: 70.48 27.86 3.85 3.85 0
box red flat: 78.1 27.86 3.85 3.85 0
box red flat: 85.71 27.86 3.85 3.85 0
box blue flat: 93.33 27.86 26.71 3.85 0
box gold pale flat: 70.48 31.67 3.85 3.85 0
box green pale flat: 74.29 31.67 7.66 3.85 0
box gold dark flat: 40 35.48 3.85 3.85 0
box gold pale flat: 43.81 35.48 3.85 3.85 0
box gold dark flat: 47.62 35.48 3.85 3.85 0
box gold pale flat: 51.43 35.48 3.85 3.85 0
box gold dark flat: 55.24 35.48 3.85 3.85 0
box gold pale flat: 59.05 35.48 3.85 3.85 0
box red flat: 62.86 35.48 3.85 3.85 0
box gold pale flat: 66.67 35.48 7.66 3.85 0
box green flat: 74.29 35.48 3.85 3.85 0
box green pale flat: 78.1 35.48 3.85 3.85 0
box ink flat: 85.71 35.48 3.85 3.85 0
box gold pale flat: 89.52 35.48 11.47 3.85 0
box gold dark flat: 100.95 35.48 3.85 3.85 0
box gold pale flat: 104.76 35.48 7.66 3.85 0
box gold dark flat: 112.38 35.48 3.85 3.85 0
box gold pale flat: 116.19 35.48 3.85 3.85 0
box green pale flat: 40 39.29 3.85 3.85 0
box green flat: 43.81 39.29 15.28 3.85 0
box green pale flat: 59.05 39.29 3.85 3.85 0
box green pale flat: 66.67 39.29 3.85 3.85 0
box green flat: 70.48 39.29 3.85 3.85 0
box green pale flat: 74.29 39.29 7.66 3.85 0
box ink flat: 81.9 39.29 3.85 3.85 0
box ink flat: 100.95 39.29 3.85 3.85 0
box ink flat: 116.19 39.29 3.85 3.85 0
box green pale flat: 40 43.1 11.47 3.85 0
box green flat: 51.43 43.1 11.47 3.85 0
box red flat: 62.86 43.1 3.85 3.85 0
box green flat: 66.67 43.1 11.47 3.85 0
box green pale flat: 78.1 43.1 3.85 3.85 0
box ink flat: 81.9 43.1 3.85 3.85 0
box ink flat: 93.33 43.1 3.85 3.85 0
box ink flat: 100.95 43.1 7.66 3.85 0
box green flat: 40 46.9 15.28 3.85 0
box green pale flat: 55.24 46.9 3.85 3.85 0
box green flat: 59.05 46.9 3.85 3.85 0
box green flat: 66.67 46.9 7.66 3.85 0
box green pale flat: 74.29 46.9 7.66 3.85 0
box ink flat: 81.9 46.9 11.47 3.85 0
box ink flat: 97.14 46.9 3.85 3.85 0
box ink flat: 104.76 46.9 11.47 3.85 0
box green pale flat: 40 50.71 3.85 3.85 0
box green flat: 43.81 50.71 3.85 3.85 0
box green pale flat: 47.62 50.71 7.66 3.85 0
box green flat: 55.24 50.71 7.66 3.85 0
box red flat: 62.86 50.71 3.85 3.85 0
box green flat: 66.67 50.71 3.85 3.85 0
box green pale flat: 70.48 50.71 3.85 3.85 0
box green flat: 74.29 50.71 3.85 3.85 0
box green pale flat: 78.1 50.71 3.85 3.85 0
box ink flat: 81.9 50.71 3.85 3.85 0
box ink flat: 93.33 50.71 11.47 3.85 0
box ink flat: 108.57 50.71 3.85 3.85 0
box ink flat: 116.19 50.71 3.85 3.85 0
box gold dark flat: 70.48 54.52 3.85 3.85 0
box green pale flat: 74.29 54.52 3.85 3.85 0
box green flat: 78.1 54.52 3.85 3.85 0
box ink flat: 93.33 54.52 3.85 3.85 0
box ink flat: 108.57 54.52 3.85 3.85 0
box ink flat: 116.19 54.52 3.85 3.85 0
box blue flat: 40 58.33 26.71 3.85 0
box gold pale flat: 70.48 58.33 3.85 3.85 0
box green pale flat: 74.29 58.33 7.66 3.85 0
box ink flat: 85.71 58.33 3.85 3.85 0
box ink flat: 97.14 58.33 3.85 3.85 0
box ink flat: 104.76 58.33 7.66 3.85 0
box blue flat: 40 62.14 3.85 3.85 0
box blue flat: 62.86 62.14 3.85 3.85 0
box gold pale flat: 70.48 62.14 3.85 3.85 0
box green flat: 74.29 62.14 7.66 3.85 0
box ink flat: 93.33 62.14 7.66 3.85 0
box ink flat: 104.76 62.14 3.85 3.85 0
box blue flat: 40 65.95 3.85 3.85 0
box blue flat: 47.62 65.95 11.47 3.85 0
box blue flat: 62.86 65.95 3.85 3.85 0
box gold dark flat: 70.48 65.95 3.85 3.85 0
box green flat: 74.29 65.95 3.85 3.85 0
box green pale flat: 78.1 65.95 3.85 3.85 0
box ink flat: 85.71 65.95 3.85 3.85 0
box ink flat: 93.33 65.95 26.71 3.85 0
box blue flat: 40 69.76 3.85 3.85 0
box blue flat: 47.62 69.76 11.47 3.85 0
box blue flat: 62.86 69.76 3.85 3.85 0
box gold pale flat: 70.48 69.76 3.85 3.85 0
box green pale flat: 74.29 69.76 3.85 3.85 0
box green flat: 78.1 69.76 3.85 3.85 0
box ink flat: 81.9 69.76 3.85 3.85 0
box ink flat: 89.52 69.76 3.85 3.85 0
box ink flat: 97.14 69.76 3.85 3.85 0
box ink flat: 112.38 69.76 3.85 3.85 0
box blue flat: 40 73.57 3.85 3.85 0
box blue flat: 47.62 73.57 11.47 3.85 0
box blue flat: 62.86 73.57 3.85 3.85 0
box gold dark flat: 70.48 73.57 3.85 3.85 0
box green flat: 74.29 73.57 7.66 3.85 0
box ink flat: 81.9 73.57 3.85 3.85 0
box ink flat: 89.52 73.57 11.47 3.85 0
box ink flat: 104.76 73.57 3.85 3.85 0
box ink flat: 116.19 73.57 3.85 3.85 0
box blue flat: 40 77.38 3.85 3.85 0
box blue flat: 62.86 77.38 3.85 3.85 0
box gold pale flat: 70.48 77.38 3.85 3.85 0
box green pale flat: 74.29 77.38 7.66 3.85 0
box ink flat: 81.9 77.38 11.47 3.85 0
box ink flat: 104.76 77.38 3.85 3.85 0
box ink flat: 112.38 77.38 7.66 3.85 0
box blue flat: 40 81.19 26.71 3.85 0
box gold dark flat: 70.48 81.19 3.85 3.85 0
box green flat: 74.29 81.19 3.85 3.85 0
box green pale flat: 78.1 81.19 3.85 3.85 0
box ink flat: 81.9 81.19 3.85 3.85 0
box ink flat: 89.52 81.19 11.47 3.85 0
box ink flat: 116.19 81.19 3.85 3.85 0
= Finder pattern: 45.71 18.33
= Same corner mark: 114.29 18.33
= Timing pattern: 64.76 45
= Format details: 102.86 37.38
= Message bits: 110.48 56.43
= Error correction: 45.71 41.19
= Quiet border: 38 80

@ Bloch sphere | qubit state, quantum bit
about every state of one qubit is a point on a ball
words qubit, superposition, quantum state, phase, sphere, pole
circle blue pale: 80 45 40
circle blue w1 open: 80 45 40
curve blue w.6 dash: 119.98 44.52, 119.13 42.16, 117.09 39.88, 113.92 37.75, 109.73 35.85, 104.63 34.22, 98.78 32.92, 92.36 31.99, 85.57 31.45, 78.6 31.33, 71.68 31.62, 65.02 32.32, 58.8 33.4, 53.23 34.83, 48.48 36.58, 44.68 38.58, 41.96 40.77, 40.39 43.1, 40 44.88
curve blue w.9: 61.22 57.08, 67.64 58.01, 74.43 58.55, 81.4 58.67, 88.32 58.38, 94.98 57.68, 101.2 56.6, 106.77 55.17, 111.52 53.42, 115.32 51.42, 118.04 49.23, 119.61 46.9, 120 45.12
curve blue w.9: 40.02 45.48, 40.87 47.84, 42.91 50.12, 46.08 52.25, 50.27 54.15, 55.37 55.78, 61.22 57.08
line grey w.8: 80 82.59, 80 7.41
arrow grey w.9: 80 45, 54.52 61.39
arrow grey w.9: 80 45, 121.68 52.58
line coral w.7 dash: 96.62 28.28, 96.62 53.43
line coral w.7 dash: 80 45, 96.62 53.43
curve gold w1.2: 80 29.21, 80.98 29.8, 81.95 30.55, 82.9 31.46, 83.82 32.52, 84.7 33.71, 85.52 35.03, 86.29 36.46, 86.98 37.98
curve green w1.2: 72.11 50.07, 74.19 50.39, 76.36 50.61, 78.61 50.73, 80.88 50.74, 83.13 50.65, 85.33 50.45, 87.43 50.15, 89.39 49.76
arrow red w1.7: 80 45, 96.62 28.28
ball ink: 80 45 1.4
ball violet: 80 7.41 2
ball violet: 80 82.59 2
= State 0: 80 7.41
= State 1: 80 82.59
= This qubit state: 93.3 31.62
= Tilt sets the odds: 83.82 32.52
= Phase angle: 79.97 50.75
= Equal mixtures: 118.97 48.08
= Shadow on the equator: 93.3 51.74

@ RGB colour cube in 3D | rgb cube, colour cube, additive colour space
about red, green and blue amounts as three directions
words rgb, colour, red, green, blue, pixel, additive
view 38 26
box #00ff00 round.03: -2 -2 0 .94 .94 .94
box #00ff40 round.03: -2 -2 1 .94 .94 .94
box #00ff80 round.03: -2 -2 2 .94 .94 .94
box #00ffbf round.03: -2 -2 3 .94 .94 .94
box #00ffff round.03: -2 -2 4 .94 .94 .94
box #00bfff round.03: -2 -1 4 .94 .94 .94
box #0080ff round.03: -2 0 4 .94 .94 .94
box #0040ff round.03: -2 1 4 .94 .94 .94
box #0000ff round.03: -2 2 4 .94 .94 .94
box #40ff00 round.03: -1 -2 0 .94 .94 .94
box #40ff40 round.03: -1 -2 1 .94 .94 .94
box #40ff80 round.03: -1 -2 2 .94 .94 .94
box #40ffbf round.03: -1 -2 3 .94 .94 .94
box #40ffff round.03: -1 -2 4 .94 .94 .94
box #40bfff round.03: -1 -1 4 .94 .94 .94
box #4080ff round.03: -1 0 4 .94 .94 .94
box #4040ff round.03: -1 1 4 .94 .94 .94
box #4000ff round.03: -1 2 4 .94 .94 .94
box #80ff00 round.03: 0 -2 0 .94 .94 .94
box #80ff40 round.03: 0 -2 1 .94 .94 .94
box #80ff80 round.03: 0 -2 2 .94 .94 .94
box #80ffbf round.03: 0 -2 3 .94 .94 .94
box #80ffff round.03: 0 -2 4 .94 .94 .94
box #80bfff round.03: 0 -1 4 .94 .94 .94
box #8080ff round.03: 0 0 4 .94 .94 .94
box #8040ff round.03: 0 1 4 .94 .94 .94
box #8000ff round.03: 0 2 4 .94 .94 .94
box #bfff00 round.03: 1 -2 0 .94 .94 .94
box #bfff40 round.03: 1 -2 1 .94 .94 .94
box #bfff80 round.03: 1 -2 2 .94 .94 .94
box #bfffbf round.03: 1 -2 3 .94 .94 .94
box #bfffff round.03: 1 -2 4 .94 .94 .94
box #bfbfff round.03: 1 -1 4 .94 .94 .94
box #bf80ff round.03: 1 0 4 .94 .94 .94
box #bf40ff round.03: 1 1 4 .94 .94 .94
box #bf00ff round.03: 1 2 4 .94 .94 .94
box #ffff00 round.03: 2 -2 0 .94 .94 .94
box #ffff40 round.03: 2 -2 1 .94 .94 .94
box #ffff80 round.03: 2 -2 2 .94 .94 .94
box #ffffbf round.03: 2 -2 3 .94 .94 .94
box #ffffff round.03: 2 -2 4 .94 .94 .94
box #ffbf00 round.03: 2 -1 0 .94 .94 .94
box #ffbf40 round.03: 2 -1 1 .94 .94 .94
box #ffbf80 round.03: 2 -1 2 .94 .94 .94
box #ffbfbf round.03: 2 -1 3 .94 .94 .94
box #ffbfff round.03: 2 -1 4 .94 .94 .94
box #ff8000 round.03: 2 0 0 .94 .94 .94
box #ff8040 round.03: 2 0 1 .94 .94 .94
box #ff8080 round.03: 2 0 2 .94 .94 .94
box #ff80bf round.03: 2 0 3 .94 .94 .94
box #ff80ff round.03: 2 0 4 .94 .94 .94
box #ff4000 round.03: 2 1 0 .94 .94 .94
box #ff4040 round.03: 2 1 1 .94 .94 .94
box #ff4080 round.03: 2 1 2 .94 .94 .94
box #ff40bf round.03: 2 1 3 .94 .94 .94
box #ff40ff round.03: 2 1 4 .94 .94 .94
box #ff0000 round.03: 2 2 0 .94 .94 .94
box #ff0040 round.03: 2 2 1 .94 .94 .94
box #ff0080 round.03: 2 2 2 .94 .94 .94
box #ff00bf round.03: 2 2 3 .94 .94 .94
box #ff00ff round.03: 2 2 4 .94 .94 .94
= White, all three full: 2.3 -2.3 4.94
= Yellow: 2.3 -2.3 .2
= Magenta: 2.4 2 4.94
= Cyan: -2 -2.4 4.8
= Green: -2 -2.47 .4
= Red: 2.47 2 .4
= Blue: -2 2 4.94

@ Circular queue | ring buffer, circular buffer
about two pointers chase each other round a fixed ring
words queue, ring buffer, head, tail, enqueue, dequeue, wrap
svg blue light: M80.56 5 A40 40 0 0 1 99.51 10.08 L91.22 24.92 A23 23 0 0 0 80.32 22 Z
text ink "D": 88.15 14.57 5.4
text grey dark "0": 84.92 26.65 3.6
svg blue light: M100.48 10.64 A40 40 0 0 1 114.36 24.52 L99.76 33.22 A23 23 0 0 0 91.78 25.24 Z
text ink "E": 102.27 22.73 5.4
text grey dark "1": 93.44 31.56 3.6
svg blue light: M114.92 25.49 A40 40 0 0 1 120 44.44 L103 44.68 A23 23 0 0 0 100.08 33.78 Z
text ink "F": 110.43 36.85 5.4
text grey dark "2": 98.35 40.08 3.6
svg white: M120 45.56 A40 40 0 0 1 114.92 64.51 L100.08 56.22 A23 23 0 0 0 103 45.32 Z
text grey dark "3": 98.35 49.92 3.6
svg white: M114.36 65.48 A40 40 0 0 1 100.48 79.36 L91.78 64.76 A23 23 0 0 0 99.76 56.78 Z
text grey dark "4": 93.44 58.44 3.6
svg white: M99.51 79.92 A40 40 0 0 1 80.56 85 L80.32 68 A23 23 0 0 0 91.22 65.08 Z
text grey dark "5": 84.92 63.35 3.6
svg white: M79.44 85 A40 40 0 0 1 60.49 79.92 L68.78 65.08 A23 23 0 0 0 79.68 68 Z
text grey dark "6": 75.08 63.35 3.6
svg white: M59.52 79.36 A40 40 0 0 1 45.64 65.48 L60.24 56.78 A23 23 0 0 0 68.22 64.76 Z
text grey dark "7": 66.56 58.44 3.6
svg white: M45.08 64.51 A40 40 0 0 1 40 45.56 L57 45.32 A23 23 0 0 0 59.92 56.22 Z
text grey dark "8": 61.65 49.92 3.6
svg coral light: M40 44.44 A40 40 0 0 1 45.08 25.49 L59.92 33.78 A23 23 0 0 0 57 44.68 Z
text ink "A": 49.57 36.85 5.4
text grey dark "9": 61.65 40.08 3.6
svg blue light: M45.64 24.52 A40 40 0 0 1 59.52 10.64 L68.22 25.24 A23 23 0 0 0 60.24 33.22 Z
text ink "B": 57.73 22.73 5.4
text grey dark "10": 66.56 31.56 3.6
svg blue light: M60.49 10.08 A40 40 0 0 1 79.44 5 L79.68 22 A23 23 0 0 0 68.78 24.92 Z
text ink "C": 71.85 14.57 5.4
text grey dark "11": 75.08 26.65 3.6
arrow coral w1.6: 27.84 31.02, 39.91 34.26
arrow green w1.6: 132.16 58.98, 120.09 55.74
svg grey w1 open: M70.47 39.5 A11 11 0 1 1 80 56
arrow grey w1: 81.15 55.94, 78.47 55.89
= Head, next out: 31.7 32.06
= Tail, next free slot: 128.3 57.94
= Oldest item: 45.57 38.85
= Newest item: 114.43 38.85
= Empty slot: 70.94 78.81
= Wraps past zero: 80 6
`;
