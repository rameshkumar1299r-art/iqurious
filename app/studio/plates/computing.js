export default String.raw`
@ Motherboard | mainboard, system board
about the main circuit board that joins every part
words motherboard, socket, slot, chipset, bus, port
box green dark: 20 3 120 84 3
box silver: 56 14 30 30 2
box grey dark: 61 19 20 20 1
text white "CPU": 71 29 4
box cream x4 6,0: 96 10 3.4 46 1
box black x3 0,8: 36 60 74 3.6 1
box iron: 100 62 18 18 2
text white "chip": 109 71 3.6
box silver x3 0,13: 16 10 14 10 1
box steel: 126 14 8 34 1
circle silver: 126 70 7
circle steel w.5: 126 70 4
line gold w.6: 86 22, 96 22
line gold w.6: 86 30, 96 30
line gold w.6: 80 44, 80 54, 109 54, 109 62
line gold w.6: 66 44, 66 60
flow cyan: 86 26, 96 26
flow cyan: 80 44, 80 54, 109 54, 109 62
ball silver x2 108,0: 26 82 2
ball silver: 134 8 2
= CPU socket: 58 16
= Memory slots: 115 14
= Expansion slot: 50 68
= Chipset: 103 65
= Back ports: 20 25
= Power connector: 130 40
= Clock battery: 126 70
= Data tracks: 92 54

@ CPU chip package | processor package, integrated circuit package
about a processor cut through, die to pins
words die, heat spreader, substrate, solder bumps, pins
svg steel: M38 26 L122 26 L122 44 L112 44 L112 36 L48 36 L48 44 L38 44 Z
box silver light: 48 36 64 3 0
box iron: 58 39 44 9 0
ball silver x10 4.4,0: 60.2 50 1.8
box green: 26 52 108 12 1
line gold w.6: 62 52, 46 64
line gold w.6: 76 52, 68 64
line gold w.6: 88 52, 94 64
line gold w.6: 100 52, 116 64
box gold x13 8,0: 30.5 64 3 12 .5
wave fire: 62 20 62 6 2 2
wave fire: 80 20 80 6 2 2
wave fire: 98 20 98 6 2 2
flow fire: 80 39, 80 8
= Metal lid: 42 28
= Thermal paste: 104 37.5
= Silicon die: 68 43
= Solder bumps: 99 50
= Substrate: 130 58
= Contact pins: 126 72
= Heat out: 98 12

@ Von Neumann architecture | stored program computer
about one memory holding both program and data
words cpu, control unit, alu, registers, memory, bus
box blue pale: 40 6 80 48 3
text ink "CPU": 80 11 4
box cream: 46 16 32 14 2
text ink "Control unit": 62 23 3.6
box cream: 82 16 32 14 2
text ink "ALU": 98 23 4
box cream: 46 34 68 14 2
text ink "Registers": 80 41 4
box gold light: 40 70 80 14 2
text ink "Memory": 80 77 4
box green light: 4 23 28 14 2
text ink "Input": 18 30 4
box green light: 128 23 28 14 2
text ink "Output": 142 30 4
arrow ink w1: 32 30, 40 30
arrow ink w1: 120 30, 128 30
arrow ink w1 both: 80 54, 80 70
flow blue: 80 70, 80 54
flow blue: 32 30, 40 30
flow blue: 120 30, 128 30
= Control unit: 48 18
= Arithmetic unit: 112 18
= Registers: 48 46
= Shared bus: 80 62
= Program and data: 44 72
= Input device: 6 25
= Output device: 154 35

@ CPU datapath | instruction execution path
about one instruction moving from memory through the processor
words program counter, instruction register, decoder, register file, alu
box cream: 4 10 30 16 2
text ink "PC": 19 18 4
box gold light: 4 58 30 24 2
text ink "Memory": 19 70 4
box cream: 46 10 30 16 2
text ink "IR": 61 18 4
box violet pale: 88 10 30 16 2
text ink "Decoder": 103 18 4
box cream: 46 58 30 24 2
text ink "Registers": 61 70 4
poly blue light: 96 52, 110 62, 110 78, 96 88, 96 74, 101 70, 96 66
text ink "ALU": 105.5 70 3.4
step Fetch
arrow ink w1: 19 26, 19 58
bend blue w1: 34 62, 40 40, 52 26
step Decode
arrow blue w1: 76 18, 88 18
bend violet w1: 103 26, 103 42, 103 58
step Execute
arrow ink w1: 76 62, 96 62
arrow ink w1: 76 78, 96 78
step Write back
bend coral w1: 110 70, 150 44, 100 40
line coral w1: 100 40, 61 46
arrow coral w1: 61 46, 61 58
= Program counter: 8 12
= Instruction register: 72 12
= Control decoder: 114 12
= Main memory: 6 80
= Register file: 48 80
= Arithmetic unit: 98 84
= Result path: 80 43

@ Memory hierarchy | storage hierarchy
about small fast memory on top, big slow below
words register, cache, ram, ssd, latency, capacity
poly red light: 80 4, 90.5 18, 69.5 18
poly orange light: 69.5 18, 90.5 18, 101 32, 59 32
poly gold light: 59 32, 101 32, 111.5 46, 48.5 46
poly green light: 48.5 46, 111.5 46, 122 60, 38 60
poly cyan light: 38 60, 122 60, 132.5 74, 27.5 74
poly blue light: 27.5 74, 132.5 74, 143 88, 17 88
text ink "Reg": 80 13.5 3.4
text ink "L1 cache": 80 25 4
text ink "L2 and L3": 80 39 4
text ink "Main memory": 80 53 4
text ink "SSD": 80 67 4
text ink "Disk and tape": 80 81 4
arrow red w1.4: 14 76, 14 12
text ink "faster": 14 82 4
arrow blue w1.4: 150 12, 150 76
text ink "bigger": 148 82 4
flow ink: 112 62, 92 24
= Registers: 76 11
= First cache: 66 25
= Shared caches: 100 40
= RAM: 46 53
= Solid state: 118 67
= Cheapest storage: 134 84

@ RAM cell | dram cell, one transistor one capacitor
about one bit kept as charge behind a switch
words dram, word line, bit line, capacitor, transistor, refresh
line ink w1.4: 36 6, 36 86
line ink w1.4: 14 18, 146 18
line ink w1: 70 18, 70 36
line ink w2: 58 36, 82 36
line ink w2: 58 42, 82 42
line ink w1: 36 52, 58 52, 58 42
line ink w1: 82 42, 82 52, 108 52, 108 58
line ink w2: 96 58, 120 58
line ink w2: 96 68, 120 68
line ink w1: 108 68, 108 76
line ink w1: 98 76, 118 76
line ink w1: 102 80, 114 80
line ink w1: 106 84, 110 84
ball ink: 36 52 1.8
dots blue: 108 63 8 14 .8 3
flow blue: 36 80, 36 52, 58 52, 58 42, 82 42, 82 52, 108 52, 108 58
flow gold: 14 18, 70 18, 70 36
= Word line: 130 18
= Bit line: 36 74
= Gate: 66 36
= Access transistor: 76 42
= Storage capacitor: 120 68
= Stored charge: 106 63
= Ground: 114 80

@ Flash memory cell | floating gate transistor
about charge trapped on an insulated gate keeps a bit
words floating gate, control gate, oxide, source, drain, electron
box rose light: 16 54 128 32 2
box blue: 22 54 30 16 3
box blue: 108 54 30 16 3
box cyan pale: 48 46 64 8 0
box gold: 52 36 56 10 1
box cyan pale: 52 28 56 8 0
box iron: 52 14 56 14 1
box silver: 26 46 18 8 0
box silver: 116 46 18 8 0
line ink w1: 80 14, 80 5
line ink w1: 35 46, 35 36
line ink w1: 125 46, 125 36
dots blue dark: 80 41 24 24 .9 3.5
flow blue: 46 57, 68 55, 76 50, 76 44
text white "n": 36 63 4
text white "n": 122 63 4
text ink "p silicon": 80 77 4
= Control gate: 102 18
= Blocking oxide: 104 32
= Floating gate: 56 41
= Tunnel oxide: 104 50
= Source: 26 66
= Drain: 134 66
= Trapped electrons: 92 41

@ Hard disk | hard drive, magnetic disk
about a spinning platter read by a swinging arm
words platter, spindle, actuator, head, track, sector
box steel light: 14 3 132 84 5
{ spin90 @66,45
circle silver: 66 45 38
circle open grey w.4: 66 45 31
circle open grey w.4: 66 45 24
circle open grey w.4: 66 45 17
line grey w.4: 66 45, 104 45
line grey w.4: 66 45, 66 7
line grey w.4: 66 45, 28 45
}
circle iron: 66 45 10
circle silver: 66 45 4
svg gold light: M100 66 Q126 64 138 76 L124 84 Q104 80 100 66 Z
{ sway3 @124,70
poly silver dark: 120 66, 127 72, 90 29, 88 31
box black: 85 27 6 5 1
}
circle iron: 124 70 8
circle silver: 124 70 3
box green: 16 76 18 9 1
= Platter: 34 30
= Spindle motor: 66 45
= Track: 84 66
= Read write head: 88 29
= Actuator arm: 106 51
= Voice coil motor: 130 79
= Connector board: 25 80

@ Solid state drive | ssd
about memory chips and a controller, no moving parts
words ssd, controller, nand flash, cache, connector
box green: 24 16 128 58 2
box gold: 12 26 12 14 0
box gold: 12 44 12 30 0
line green dark w.5 x6 0,4.5: 12 47, 24 47
line green dark w.5 x3 0,4: 12 29, 24 29
box iron: 36 30 28 28 2
text white "control": 50 44 3.6
box grey dark: 36 62 28 9 1
text white "cache": 50 66.5 3.4
box black x3 24,0: 76 22 20 21 1
box black x3 24,0: 76 49 20 21 1
text white "NAND": 86 32.5 3.4
text white "NAND": 110 32.5 3.4
text white "NAND": 134 32.5 3.4
text white "NAND": 86 59.5 3.4
text white "NAND": 110 59.5 3.4
text white "NAND": 134 59.5 3.4
line gold w.6: 24 33, 36 33
line gold w.6: 64 38, 76 33
line gold w.6: 64 50, 76 59
line gold w.6: 50 58, 50 62
flow cyan: 24 33, 36 33
flow cyan: 64 38, 76 33
flow cyan: 64 50, 76 59
circle silver: 148 45 3
= Edge connector: 16 60
= Controller: 40 32
= DRAM cache: 40 68
= Flash chips: 140 26
= Data channels: 70 55
= Mounting hole: 148 45

@ Optical disc | cd, dvd, blu-ray
about a laser reads bumps along a spiral track
words laser, pit, land, reflective layer, lens, detector
box sky pale clear: 10 36 140 16 0
box silver: 10 28 140 8 0
box blue light: 10 22 140 6 0
svg silver dark: M10 36 L28 36 L28 32 L44 32 L44 36 L58 36 L58 32 L64 32 L64 36 L92 36 L92 32 L112 32 L112 36 L126 36 L126 32 L140 32 L140 36 L150 36 Z
poly red clear flat: 72 60, 88 60, 81 36, 79 36
ellipse cyan clear: 80 60 13 3.6
box cyan pale clear: 74 67 12 12 1
line cyan dark w.8: 74 79, 86 67
box iron: 68 83 24 7 1
box gold: 114 67 20 12 2
line red w1 dash: 86 73, 114 73
flow red: 80 83, 80 36
flow coral: 81 36, 81 72, 114 73
= Label coat: 20 25
= Reflective layer: 20 30
= Pits: 102 32
= Lands: 78 34
= Clear plastic: 140 46
= Focus lens: 68 60
= Beam splitter: 75 70
= Laser: 71 86
= Light detector: 130 73

@ GPU vs CPU | graphics processor, cpu and gpu
about a few strong cores against many small ones
words core, cache, thread, parallel, latency, throughput
box blue pale: 6 12 68 66 3
text ink "CPU": 40 7 4
box blue x2 32,0: 10 16 28 20 2
box blue x2 32,0: 10 40 28 20 2
box gold light: 10 64 60 10 1
text ink "large cache": 40 69 3.6
text white "core": 24 26 4
text white "core": 56 26 4
text white "core": 24 50 4
text white "core": 56 50 4
box green pale: 86 12 68 66 3
text ink "GPU": 120 7 4
box green x8 8,0: 89 16 6 6 1
box green x8 8,0: 89 24 6 6 1
box green x8 8,0: 89 32 6 6 1
box green x8 8,0: 89 40 6 6 1
box green x8 8,0: 89 48 6 6 1
box green x8 8,0: 89 56 6 6 1
box gold light: 90 64 60 10 1
text ink "small cache": 120 69 3.6
flow blue: 10 84, 70 84
flow green: 90 82, 150 82
flow green: 90 85, 150 85
flow green: 90 88, 150 88
= Big core: 12 18
= Big cache: 66 72
= Tiny cores: 148 19
= Little cache: 146 72
= One long job: 40 84
= Many jobs at once: 120 88

@ Pipeline stages | instruction pipeline
about fetch, decode, execute, memory, write back, all overlapping
words pipeline, fetch, decode, execute, clock cycle, throughput
box blue x1: 10 12 14 11 1
box violet: 25 12 14 11 1
box coral: 40 12 14 11 1
box gold: 55 12 14 11 1
box green: 70 12 14 11 1
box blue: 25 25 14 11 1
box violet: 40 25 14 11 1
box coral: 55 25 14 11 1
box gold: 70 25 14 11 1
box green: 85 25 14 11 1
box blue: 40 38 14 11 1
box violet: 55 38 14 11 1
box coral: 70 38 14 11 1
box gold: 85 38 14 11 1
box green: 100 38 14 11 1
box blue: 55 51 14 11 1
box violet: 70 51 14 11 1
box coral: 85 51 14 11 1
box gold: 100 51 14 11 1
box green: 115 51 14 11 1
box blue: 70 64 14 11 1
box violet: 85 64 14 11 1
box coral: 100 64 14 11 1
box gold: 115 64 14 11 1
box green: 130 64 14 11 1
text white "IF": 17 17.5 4
text white "ID": 32 17.5 4
text white "EX": 47 17.5 4
text white "MEM": 62 17.5 3.4
text white "WB": 77 17.5 4
text white "IF": 32 30.5 4
text white "ID": 47 30.5 4
text white "EX": 62 30.5 4
text white "MEM": 77 30.5 3.4
text white "WB": 92 30.5 4
text white "IF": 47 43.5 4
text white "ID": 62 43.5 4
text white "EX": 77 43.5 4
text white "MEM": 92 43.5 3.4
text white "WB": 107 43.5 4
text white "IF": 62 56.5 4
text white "ID": 77 56.5 4
text white "EX": 92 56.5 4
text white "MEM": 107 56.5 3.4
text white "WB": 122 56.5 4
text white "IF": 77 69.5 4
text white "ID": 92 69.5 4
text white "EX": 107 69.5 4
text white "MEM": 122 69.5 3.4
text white "WB": 137 69.5 4
arrow ink w1: 10 83, 150 83
text ink "clock cycles": 80 88 3.6
= Instruction 1: 12 13
= Instruction 2: 27 26
= Instruction 3: 42 39
= Instruction 4: 57 52
= Instruction 5: 72 65
= Cycle 1: 17 83
= One done per cycle: 142 73

@ Virtual memory paging | page table, address translation
about program pages mapped to scattered frames in RAM
words virtual address, page table, frame, page fault, swap
box blue x1: 8 10 30 13 1
box violet: 8 23 30 13 1
box coral: 8 36 30 13 1
box gold: 8 49 30 13 1
text white "Page 0": 23 16.5 4
text white "Page 1": 23 29.5 4
text white "Page 2": 23 42.5 4
text white "Page 3": 23 55.5 4
box cream: 64 10 28 13 0
box cream: 64 23 28 13 0
box cream: 64 36 28 13 0
box cream: 64 49 28 13 0
text ink "frame 3": 78 16.5 4
text ink "frame 0": 78 29.5 4
text ink "on disk": 78 42.5 4
text ink "frame 1": 78 55.5 4
box gold: 122 10 30 13 1
box violet: 122 23 30 13 1
box grey light: 122 36 30 13 1
box blue: 122 49 30 13 1
text white "Page 3": 137 16.5 4
text white "Page 1": 137 29.5 4
text ink "other": 137 42.5 4
text white "Page 0": 137 55.5 4
cylinder coral light: 64 70 28 17
text ink "Page 2": 78 80 4
arrow ink w.8: 38 16.5, 64 16.5
arrow ink w.8: 38 29.5, 64 29.5
arrow ink w.8: 38 42.5, 64 42.5
arrow ink w.8: 38 55.5, 64 55.5
arrow blue w.8: 92 16.5, 122 55.5
arrow violet w.8: 92 29.5, 122 29.5
arrow gold w.8: 92 55.5, 122 16.5
bend coral w.8 dash: 92 42.5, 104 62, 92 76
flow coral: 92 76, 100 66, 100 52, 92 43
= Program's pages: 9 62
= Page table: 66 10
= Physical frames: 150 62
= Swap on disk: 66 82
= Page fault: 100 66

@ Process states | process lifecycle, scheduling states
about a process moving between ready, running and waiting
words process, scheduler, ready, running, waiting, interrupt
circle grey light: 16 30 13
circle blue light: 55 30 13
circle green light: 105 30 13
circle coral light: 144 30 13
circle gold light: 80 72 13
text ink "New": 16 30 4
text ink "Ready": 55 30 4
text ink "Running": 105 30 4
text ink "Done": 144 30 4
text ink "Waiting": 80 72 4
arrow ink w1: 29 30, 42 30
arrow ink w1: 68 25, 92 25
arrow ink w1: 92 35, 68 35
arrow ink w1: 118 30, 131 30
arrow ink w1: 99 41.5, 89 62
arrow ink w1: 71 62, 61 41.5
flow green: 68 25, 92 25
flow coral: 99 41.5, 89 62
flow gold: 71 62, 61 41.5
text ink "admit": 35.5 26.5 3.4
text ink "dispatch": 80 21 3.4
text ink "interrupt": 80 39.5 3.4
text ink "exit": 124.5 26.5 3.4
text ink "needs I/O": 105 55 3.4
text ink "I/O done": 56 55 3.4
= Just created: 16 19
= Waiting for CPU: 55 19
= Using the CPU: 105 19
= Finished: 144 19
= Blocked: 80 82

@ Threads and processes | multithreading, thread vs process
about threads share one memory, processes keep their own
words process, thread, shared memory, stack, context switch
box blue pale: 6 8 88 76 4
text ink "one process": 50 14 4
box gold light: 12 20 76 14 2
text ink "shared code and data": 50 27 4
box cream x3 27,0: 12 40 22 38 2
wave blue w1: 23 46 23 64 2.4 2.5
wave violet w1: 50 46 50 64 2.4 2.5
wave coral w1: 77 46 77 64 2.4 2.5
box grey light: 14 68 18 7 1
box grey light: 41 68 18 7 1
box grey light: 68 68 18 7 1
text ink "stack": 23 71.5 3.4
text ink "stack": 50 71.5 3.4
text ink "stack": 77 71.5 3.4
box green pale: 114 8 40 36 4
box violet pale: 114 48 40 36 4
box gold light: 120 14 28 9 2
box gold light: 120 54 28 9 2
text ink "memory": 134 18.5 3.6
text ink "memory": 134 58.5 3.6
wave green w1: 134 27 134 40 2.4 2
wave violet w1: 134 67 134 80 2.4 2
= Shared memory: 16 24
= Thread: 23 52
= Own stack: 86 72
= Second process: 152 26
= Walled off: 152 66

@ Deadlock | circular wait
about two processes each holding what the other needs
words deadlock, lock, resource, circular wait, mutex
circle blue light: 26 45 17
circle coral light: 134 45 17
box gold light: 66 8 28 20 3
box green light: 66 62 28 20 3
text ink "Process A": 26 45 4
text ink "Process B": 134 45 4
text ink "Lock 1": 80 18 4
text ink "Lock 2": 80 72 4
arrow blue w1.4: 66 18, 33 29.5
arrow blue w1.4 dash: 33 60.5, 66 72
arrow coral w1.4: 94 72, 127 60.5
arrow coral w1.4 dash: 127 29.5, 94 18
circle red light: 80 45 11
text ink "circular": 80 42.5 3.6
text ink "wait": 80 47.5 3.6
flow blue: 66 18, 33 29.5
flow coral: 94 72, 127 60.5
= A holds 1: 49 24
= A wants 2: 49 66
= B holds 2: 111 66
= B wants 1: 111 24

@ Operating system layers | os architecture, kernel and user space
about software layers between your programs and the hardware
words kernel, system call, driver, shell, hardware, user mode
box blue light x3 46,0: 12 6 44 15 2
text ink "Browser": 34 13.5 4
text ink "Editor": 80 13.5 4
text ink "Game": 126 13.5 4
box violet pale: 12 24 136 13 2
text ink "Libraries and shell": 80 30.5 4
box gold: 12 40 136 4 1
box coral light: 12 47 136 17 2
text ink "Kernel": 80 55.5 4.4
box green light x3 46,0: 12 67 44 9 1
text ink "drivers": 34 71.5 3.6
text ink "drivers": 80 71.5 3.6
text ink "drivers": 126 71.5 3.6
box iron x3 46,0: 12 79 44 9 1
text white "screen": 34 83.5 3.6
text white "disk": 80 83.5 3.6
text white "network": 126 83.5 3.6
arrow ink w.8 both: 56 37, 56 47
arrow ink w.8 both: 104 37, 104 47
flow blue: 56 33, 56 55
= Applications: 14 9
= Libraries: 14 30
= System calls: 14 42
= Core of the system: 146 55
= Device drivers: 146 71
= Hardware: 146 83

@ Compiler stages | compiler pipeline, how a compiler works
about source code turned step by step into machine code
words lexer, parser, syntax tree, optimiser, machine code
box blue light: 4 8 42 20 2
box violet pale: 59 8 42 20 2
box coral light: 114 8 42 20 2
box green light: 59 60 42 20 2
box steel: 4 60 42 20 2
step Read
text ink "x = a + 2": 25 18 4.4
arrow ink w1: 46 18, 59 18
text ink "Lexer": 80 15 4.6
text ink "tokens": 80 21.4 3.8
box cream: 59 31 7.6 8 1
box cream: 67.6 31 7.6 8 1
box cream: 76.2 31 7.6 8 1
box cream: 84.8 31 7.6 8 1
box cream: 93.4 31 7.6 8 1
text ink "x": 62.8 35 3.6
text ink "=": 71.4 35 3.6
text ink "a": 80 35 3.6
text ink "+": 88.6 35 3.6
text ink "2": 97.2 35 3.6
step Parse
arrow ink w1: 101 18, 114 18
text ink "Parser": 135 15 4.6
text ink "syntax tree": 135 21.4 3.8
line ink w.8: 135 36, 126 45
line ink w.8: 135 36, 144 45
line ink w.8: 144 45, 137 54
line ink w.8: 144 45, 151 54
circle cream: 135 36 4
circle cream: 126 45 4
circle cream: 144 45 4
circle cream: 137 54 3.6
circle cream: 151 54 3.6
text ink "=": 135 36 3.6
text ink "x": 126 45 3.6
text ink "+": 144 45 3.6
text ink "a": 137 54 3.4
text ink "2": 151 54 3.4
step Improve
arrow ink w1: 126 56, 101 68
text ink "optimise": 80 70 4.4
step Emit
arrow ink w1: 59 70, 46 70
text white "0110 1001": 25 70 4.4
= Source code: 8 10
= Optimiser: 80 80
= Machine code: 25 80

@ Client and server | client server model
about one side asks, the other side answers
words client, server, request, response, network
box iron: 8 20 40 28 2
box sky: 11 23 34 22 1
poly silver: 14 48, 42 48, 50 58, 6 58
box iron: 22 64 14 24 3
box sky: 24 68 10 15 1
box iron x1: 118 10 32 22 2
box iron: 118 34 32 22 2
box iron: 118 58 32 22 2
circle green blink: 124 17 1.6
circle green blink: 124 41 1.6
circle green blink: 124 65 1.6
line silver w1 x3 0,24: 130 21, 144 21
cloud: 82 38 12
arrow blue w1.2: 52 26, 114 20
arrow green w1.2: 114 56, 52 58
flow blue: 52 26, 82 23, 114 20
flow green: 114 56, 82 57, 52 58
= Laptop client: 10 34
= Phone client: 22 76
= Internet: 82 38
= Request: 100 21.3
= Response: 94 56.6
= Servers: 148 70

@ TCP handshake | three way handshake
about three messages open a reliable connection
words syn, ack, connection, sequence number, packet
box blue light: 12 4 36 14 2
box green light: 112 4 36 14 2
text ink "Client": 30 11 4.4
text ink "Server": 130 11 4.4
line grey w1: 30 18, 30 86
line grey w1: 130 18, 130 86
step SYN
arrow blue w1.4: 30 24, 130 40
text ink "SYN": 80 28 4.4
step SYN-ACK
arrow green w1.4: 130 44, 30 60
text ink "SYN-ACK": 80 48 4.4
step ACK
arrow blue w1.4: 30 64, 130 80
text ink "ACK": 80 68 4.4
flow blue: 30 24, 130 40
flow green: 130 44, 30 60
flow blue: 30 64, 130 80
= Asks to talk: 55 28
= Agrees and asks: 105 48
= Confirms: 55 68
= Time runs down: 30 82
= Connection open: 130 82

@ DNS lookup | domain name system, name resolution
about a site name turned into a numeric address
words domain name, resolver, root server, ip address, cache
box blue light: 4 36 34 20 3
text ink "Your device": 21 46 3.8
box violet pale: 58 36 34 20 3
text ink "Resolver": 75 46 4
box gold light: 118 6 38 18 3
text ink "Root server": 137 15 3.8
box coral light: 118 36 38 18 3
text ink ".com server": 137 45 3.8
box green light: 118 66 38 18 3
text ink "Site's server": 137 75 3.8
arrow ink w1 both: 38 46, 58 46
arrow gold w1 both: 90 36, 118 15
arrow coral w1 both: 92 45, 118 45
arrow green w1 both: 90 56, 118 75
flow blue: 38 46, 58 46
flow gold: 90 36, 118 15
flow coral: 92 45, 118 45
flow green: 90 56, 118 75
circle cream: 48 46 3.2
text ink "1": 48 46 3.4
circle cream: 104 25.5 3.2
text ink "2": 104 25.5 3.4
circle cream: 105 45 3.2
text ink "3": 105 45 3.4
circle cream: 104 65.5 3.2
text ink "4": 104 65.5 3.4
= Asks a name: 8 40
= Recursive resolver: 75 55
= Knows who runs .com: 154 10
= Knows who holds it: 154 45
= Gives the IP address: 154 80

@ OSI layers | osi model, seven layer model
about seven layers that carry a message across networks
words protocol, layer, packet, frame, encapsulation
box red light: 46 2 68 11 1
box orange light: 46 14.4 68 11 1
box gold light: 46 26.8 68 11 1
box green light: 46 39.2 68 11 1
box cyan light: 46 51.6 68 11 1
box blue light: 46 64 68 11 1
box violet light: 46 76.4 68 11 1
text ink "7 Application": 80 7.5 4
text ink "6 Presentation": 80 19.9 4
text ink "5 Session": 80 32.3 4
text ink "4 Transport": 80 44.7 4
text ink "3 Network": 80 57.1 4
text ink "2 Data link": 80 69.5 4
text ink "1 Physical": 80 81.9 4
arrow ink w1.4: 34 6, 34 84
arrow ink w1.4: 126 84, 126 6
flow blue: 34 6, 34 84
flow green: 126 84, 126 6
= Sending side: 34 40
= Message data: 48 7.5
= Segments: 112 44.7
= Packets: 112 57.1
= Frames: 48 69.5
= Bits on wire: 48 81.9
= Receiving side: 126 30

@ Router and packets | packet switching
about a message split into pieces taking different paths
words router, packet, routing table, hop, ip address
box blue light: 4 36 24 18 3
text ink "Sender": 16 45 3.8
box green light: 132 36 24 18 3
text ink "Receiver": 144 45 3.8
line grey w1.4: 28 45, 48 45
line grey w1.4: 48 45, 80 18
line grey w1.4: 48 45, 80 72
line grey w1.4: 80 18, 80 72
line grey w1.4: 80 18, 112 45
line grey w1.4: 80 72, 112 45
line grey w1.4: 112 45, 132 45
cylinder steel: 39 39 18 12
cylinder steel: 71 12 18 12
cylinder steel: 71 66 18 12
cylinder steel: 103 39 18 12
flow blue slow: 28 45, 48 45, 80 18, 112 45, 132 45
flow coral slow: 28 45, 48 45, 80 72, 112 45, 132 45
box blue: 58 27 7 6 1
box coral: 58 57 7 6 1
box blue: 95 27 7 6 1
text white "1": 61.5 30 3.4
text white "2": 61.5 60 3.4
text white "3": 98.5 30 3.4
= First router: 44 48
= Upper path: 80 14
= Lower path: 80 76
= Last router: 116 48
= Packet: 58 59
= Put back together: 150 52

@ Load balancer | traffic balancer
about one front door sharing requests among many servers
words load balancer, server pool, request, health check, scaling
circle blue light x1: 14 18 9
circle blue light: 14 45 9
circle blue light: 14 72 9
text ink "user": 14 18 3.6
text ink "user": 14 45 3.6
text ink "user": 14 72 3.6
box violet pale: 56 30 34 30 4
text ink "Balancer": 73 45 4
box iron: 122 6 32 20 2
box iron: 122 35 32 20 2
box iron: 122 64 32 20 2
text white "server 1": 138 16 3.8
text white "server 2": 138 45 3.8
text white "server 3": 138 74 3.8
arrow ink w.8: 23 18, 56 36
arrow ink w.8: 23 45, 56 45
arrow ink w.8: 23 72, 56 54
arrow green w1: 90 36, 122 16
arrow green w1: 90 45, 122 45
arrow green w1: 90 54, 122 74
flow blue: 23 18, 56 36
flow blue: 23 45, 56 45
flow blue: 23 72, 56 54
flow green: 90 36, 122 16
flow green: 90 45, 122 45
flow green: 90 54, 122 74
= Requests: 40 27
= Load balancer: 62 58
= Shared out: 106 26
= Server pool: 150 80

@ B-tree page | b tree index, database index page
about sorted keys in pages lead quickly to a row
words index, page, key, pointer, leaf, balanced tree
box violet pale: 56 6 48 14 1
line violet w.6: 72 6, 72 20
line violet w.6: 88 6, 88 20
text ink "30": 64 13 4.4
text ink "60": 80 13 4.4
box blue pale: 6 42 48 14 1
line blue w.6: 22 42, 22 56
line blue w.6: 38 42, 38 56
text ink "10": 14 49 4.4
text ink "20": 30 49 4.4
box green light: 6 74 48 12 1
text ink "rows": 30 80 4
arrow grey w.8: 30 56, 30 74
box blue pale: 56 42 48 14 1
line blue w.6: 72 42, 72 56
line blue w.6: 88 42, 88 56
text ink "40": 64 49 4.4
text ink "50": 80 49 4.4
box green light: 56 74 48 12 1
text ink "rows": 80 80 4
arrow grey w.8: 80 56, 80 74
box blue pale: 106 42 48 14 1
line blue w.6: 122 42, 122 56
line blue w.6: 138 42, 138 56
text ink "70": 114 49 4.4
text ink "80": 130 49 4.4
box green light: 106 74 48 12 1
text ink "rows": 130 80 4
arrow grey w.8: 130 56, 130 74
arrow ink w1: 56 20, 30 42
arrow ink w1: 80 20, 80 42
arrow ink w1: 104 20, 130 42
flow coral: 72 20, 76 28, 76 42, 72 56, 68 74
= Root page: 100 10
= Keys in order: 64 13
= Child pointer: 42 32
= Leaf page: 154 49
= Data rows: 154 80
= Search path: 76 33

@ Database join | sql join, inner join
about two tables matched on a shared key
words table, row, column, primary key, foreign key, join
box blue: 8 6 28 10 0
text white "id": 22 11 3.4
box blue: 36 6 28 10 0
text white "name": 50 11 3.4
box cream: 8 16 28 10 0
text ink "1": 22 21 3.6
box cream: 36 16 28 10 0
text ink "Asha": 50 21 3.6
box cream: 8 26 28 10 0
text ink "2": 22 31 3.6
box cream: 36 26 28 10 0
text ink "Ben": 50 31 3.6
box cream: 8 36 28 10 0
text ink "3": 22 41 3.6
box cream: 36 36 28 10 0
text ink "Chen": 50 41 3.6
box violet: 96 6 28 10 0
text white "user": 110 11 3.4
box violet: 124 6 28 10 0
text white "item": 138 11 3.4
box cream: 96 16 28 10 0
text ink "2": 110 21 3.6
box cream: 124 16 28 10 0
text ink "pen": 138 21 3.6
box cream: 96 26 28 10 0
text ink "1": 110 31 3.6
box cream: 124 26 28 10 0
text ink "book": 138 31 3.6
box cream: 96 36 28 10 0
text ink "2": 110 41 3.6
box cream: 124 36 28 10 0
text ink "lamp": 138 41 3.6
box green: 38 54 28 10 0
text white "id": 52 59 3.4
box green: 66 54 28 10 0
text white "name": 80 59 3.4
box green: 94 54 28 10 0
text white "item": 108 59 3.4
box cream: 38 64 28 10 0
text ink "1": 52 69 3.6
box cream: 66 64 28 10 0
text ink "Asha": 80 69 3.6
box cream: 94 64 28 10 0
text ink "book": 108 69 3.6
box cream: 38 74 28 10 0
text ink "2": 52 79 3.6
box cream: 66 74 28 10 0
text ink "Ben": 80 79 3.6
box cream: 94 74 28 10 0
text ink "pen": 108 79 3.6
box cream: 38 84 28 10 0
text ink "2": 52 89 3.6
box cream: 66 84 28 10 0
text ink "Ben": 80 89 3.6
box cream: 94 84 28 10 0
text ink "lamp": 108 89 3.6
line coral w.9: 64 21, 96 31
line coral w.9: 64 31, 96 21
line coral w.9: 64 31, 96 41
arrow ink w1.2: 80 38, 80 53
= Users table: 8 21
= Orders table: 152 31
= Primary key: 14 8
= Foreign key: 102 8
= Matching keys: 80 26
= Joined result: 122 59
= No match: 8 41

@ Git branches | version control, branch and merge
about work splits off, grows, then merges back
words commit, branch, merge, head, repository
line blue w2.4: 12 58, 148 58
curve green w2.4: 36 58, 44 40, 54 26, 62 24
line green w2.4: 62 24, 98 24
curve green w2.4: 98 24, 106 26, 114 42, 122 58
flow white w.5: 12 58, 148 58
flow white w.5: 36 58, 46 38, 62 24, 98 24, 112 38, 122 58
circle blue light: 12 58 5.4
circle blue light: 36 58 5.4
circle blue light: 66 58 5.4
circle blue light: 94 58 5.4
circle gold: 122 58 5.4
circle blue light: 148 58 5.4
circle green light: 62 24 5.4
circle green light: 80 24 5.4
circle green light: 98 24 5.4
text ink "A": 12 58 4
text ink "B": 36 58 4
text ink "C": 66 58 4
text ink "D": 94 58 4
text ink "M": 122 58 4
text ink "N": 148 58 4
text ink "E": 62 24 4
text ink "F": 80 24 4
text ink "G": 98 24 4
box rose light: 134 72 28 11 2
text ink "HEAD": 148 77.5 3.8
arrow ink w.8: 148 72, 148 64
= First commit: 12 62
= Branch point: 36 62
= Main branch: 80 58
= Feature branch: 90 24
= One commit: 62 20
= Merge commit: 122 62
= Current position: 160 77

@ Containers and virtual machines | docker, virtualisation, hypervisor
about VMs carry whole systems, containers share one kernel
words virtual machine, container, hypervisor, kernel, image
text ink "Virtual machines": 40 6 4.4
box blue x1: 4 12 23 12 1
text white "app 1": 15.5 18 3.6
box violet light: 4 25 23 12 1
text ink "libs": 15.5 31 3.6
box coral light: 4 38 23 14 1
text ink "guest OS": 15.5 45 3.4
box blue x1: 28.5 12 23 12 1
text white "app 2": 40 18 3.6
box violet light: 28.5 25 23 12 1
text ink "libs": 40 31 3.6
box coral light: 28.5 38 23 14 1
text ink "guest OS": 40 45 3.4
box blue x1: 53 12 23 12 1
text white "app 3": 64.5 18 3.6
box violet light: 53 25 23 12 1
text ink "libs": 64.5 31 3.6
box coral light: 53 38 23 14 1
text ink "guest OS": 64.5 45 3.4
text ink "Containers": 120 6 4.4
box blue x1: 84 12 23 12 1
text white "app 1": 95.5 18 3.6
box violet light: 84 25 23 12 1
text ink "libs": 95.5 31 3.6
box blue x1: 108.5 12 23 12 1
text white "app 2": 120 18 3.6
box violet light: 108.5 25 23 12 1
text ink "libs": 120 31 3.6
box blue x1: 133 12 23 12 1
text white "app 3": 144.5 18 3.6
box violet light: 133 25 23 12 1
text ink "libs": 144.5 31 3.6
box gold light: 4 54 72 12 1
text ink "hypervisor": 40 60 4
box gold light: 84 39 72 12 1
text ink "engine": 120 45 4
box green light: 84 53 72 13 1
text ink "host OS kernel": 120 59.5 4
box iron: 4 68 72 14 1
text white "hardware": 40 75 4
box iron: 84 68 72 14 1
text white "hardware": 120 75 4
= App: 6 14
= Own full system: 6 45
= Hypervisor: 6 60
= Physical machine: 6 75
= Libraries: 154 31
= Container engine: 154 45
= Shared kernel: 154 60

@ Neural network layer | fully connected layer, dense layer
about every input feeds every neuron through weights
words neuron, weight, bias, activation, layer
line coral w0.5: 26 18, 80 10
line blue w1.1: 26 18, 80 27.5
line blue w0.7: 26 18, 80 45
line coral w0.5: 26 18, 80 62.5
line blue w1.1: 26 18, 80 80
line blue w1.1: 26 37, 80 10
line blue w0.7: 26 37, 80 27.5
line coral w0.5: 26 37, 80 45
line blue w1.1: 26 37, 80 62.5
line blue w0.7: 26 37, 80 80
line blue w0.7: 26 56, 80 10
line coral w0.5: 26 56, 80 27.5
line blue w1.1: 26 56, 80 45
line blue w0.7: 26 56, 80 62.5
line coral w0.5: 26 56, 80 80
line coral w0.5: 26 75, 80 10
line blue w1.1: 26 75, 80 27.5
line blue w0.7: 26 75, 80 45
line coral w0.5: 26 75, 80 62.5
line blue w1.1: 26 75, 80 80
line grey w.5: 80 10, 134 32
line grey w.5: 80 10, 134 58
line grey w.5: 80 27.5, 134 32
line grey w.5: 80 27.5, 134 58
line grey w.5: 80 45, 134 32
line grey w.5: 80 45, 134 58
line grey w.5: 80 62.5, 134 32
line grey w.5: 80 62.5, 134 58
line grey w.5: 80 80, 134 32
line grey w.5: 80 80, 134 58
circle blue light: 26 18 6
circle blue light: 26 37 6
circle blue light: 26 56 6
circle blue light: 26 75 6
circle violet light: 80 10 6
curve ink w.7: 76.5 12, 79 11.5, 81 8.5, 83.5 8
circle violet light: 80 27.5 6
curve ink w.7: 76.5 29.5, 79 29.0, 81 26.0, 83.5 25.5
circle violet light: 80 45 6
curve ink w.7: 76.5 47, 79 46.5, 81 43.5, 83.5 43
circle violet light: 80 62.5 6
curve ink w.7: 76.5 64.5, 79 64.0, 81 61.0, 83.5 60.5
circle violet light: 80 80 6
curve ink w.7: 76.5 82, 79 81.5, 81 78.5, 83.5 78
circle green light: 134 32 6
circle green light: 134 58 6
flow gold: 26 18, 80 45, 134 32
flow gold: 26 56, 80 27.5, 134 58
= Inputs: 22 18
= Weights: 50 63
= Neurons: 80 10
= Activation function: 82 80
= Outputs: 138 32

@ Convolution filter | convolution kernel, cnn filter
about a small window slides over an image, making features
words convolution, kernel, pixel, feature map, stride
box grey dark: 6 20 9 9 0
text white "0": 10.5 24.5 3.4
box grey dark: 15 20 9 9 0
text white "0": 19.5 24.5 3.4
box grey dark: 24 20 9 9 0
text white "0": 28.5 24.5 3.4
box grey light: 33 20 9 9 0
text ink "1": 37.5 24.5 3.4
box grey light: 42 20 9 9 0
text ink "1": 46.5 24.5 3.4
box grey light: 51 20 9 9 0
text ink "1": 55.5 24.5 3.4
box grey dark: 6 29 9 9 0
text white "0": 10.5 33.5 3.4
box grey dark: 15 29 9 9 0
text white "0": 19.5 33.5 3.4
box grey dark: 24 29 9 9 0
text white "0": 28.5 33.5 3.4
box grey light: 33 29 9 9 0
text ink "1": 37.5 33.5 3.4
box grey light: 42 29 9 9 0
text ink "1": 46.5 33.5 3.4
box grey light: 51 29 9 9 0
text ink "1": 55.5 33.5 3.4
box grey dark: 6 38 9 9 0
text white "0": 10.5 42.5 3.4
box grey dark: 15 38 9 9 0
text white "0": 19.5 42.5 3.4
box grey dark: 24 38 9 9 0
text white "0": 28.5 42.5 3.4
box grey light: 33 38 9 9 0
text ink "1": 37.5 42.5 3.4
box grey light: 42 38 9 9 0
text ink "1": 46.5 42.5 3.4
box grey light: 51 38 9 9 0
text ink "1": 55.5 42.5 3.4
box grey dark: 6 47 9 9 0
text white "0": 10.5 51.5 3.4
box grey dark: 15 47 9 9 0
text white "0": 19.5 51.5 3.4
box grey dark: 24 47 9 9 0
text white "0": 28.5 51.5 3.4
box grey light: 33 47 9 9 0
text ink "1": 37.5 51.5 3.4
box grey light: 42 47 9 9 0
text ink "1": 46.5 51.5 3.4
box grey light: 51 47 9 9 0
text ink "1": 55.5 51.5 3.4
box grey dark: 6 56 9 9 0
text white "0": 10.5 60.5 3.4
box grey dark: 15 56 9 9 0
text white "0": 19.5 60.5 3.4
box grey dark: 24 56 9 9 0
text white "0": 28.5 60.5 3.4
box grey light: 33 56 9 9 0
text ink "1": 37.5 60.5 3.4
box grey light: 42 56 9 9 0
text ink "1": 46.5 60.5 3.4
box grey light: 51 56 9 9 0
text ink "1": 55.5 60.5 3.4
box grey dark: 6 65 9 9 0
text white "0": 10.5 69.5 3.4
box grey dark: 15 65 9 9 0
text white "0": 19.5 69.5 3.4
box grey dark: 24 65 9 9 0
text white "0": 28.5 69.5 3.4
box grey light: 33 65 9 9 0
text ink "1": 37.5 69.5 3.4
box grey light: 42 65 9 9 0
text ink "1": 46.5 69.5 3.4
box grey light: 51 65 9 9 0
text ink "1": 55.5 69.5 3.4
box gold open w2: 24 29 27 27 0
box gold light: 70 29 9 9 0
text ink "-1": 74.5 33.5 3.4
box gold light: 79 29 9 9 0
text ink "0": 83.5 33.5 3.4
box gold light: 88 29 9 9 0
text ink "1": 92.5 33.5 3.4
box gold light: 70 38 9 9 0
text ink "-1": 74.5 42.5 3.4
box gold light: 79 38 9 9 0
text ink "0": 83.5 42.5 3.4
box gold light: 88 38 9 9 0
text ink "1": 92.5 42.5 3.4
box gold light: 70 47 9 9 0
text ink "-1": 74.5 51.5 3.4
box gold light: 79 47 9 9 0
text ink "0": 83.5 51.5 3.4
box gold light: 88 47 9 9 0
text ink "1": 92.5 51.5 3.4
box green pale: 112 25 10 10 0
text ink "0": 117 30 3.6
box green: 122 25 10 10 0
text white "3": 127 30 3.6
box green: 132 25 10 10 0
text white "3": 137 30 3.6
box green pale: 142 25 10 10 0
text ink "0": 147 30 3.6
box green pale: 112 35 10 10 0
text ink "0": 117 40 3.6
box green: 122 35 10 10 0
text white "3": 127 40 3.6
box green: 132 35 10 10 0
text white "3": 137 40 3.6
box green pale: 142 35 10 10 0
text ink "0": 147 40 3.6
box green pale: 112 45 10 10 0
text ink "0": 117 50 3.6
box green: 122 45 10 10 0
text white "3": 127 50 3.6
box green: 132 45 10 10 0
text white "3": 137 50 3.6
box green pale: 142 45 10 10 0
text ink "0": 147 50 3.6
box green pale: 112 55 10 10 0
text ink "0": 117 60 3.6
box green: 122 55 10 10 0
text white "3": 127 60 3.6
box green: 132 55 10 10 0
text white "3": 137 60 3.6
box green pale: 142 55 10 10 0
text ink "0": 147 60 3.6
arrow ink w1: 62 42.5, 69 42.5
arrow ink w1: 99 42.5, 110 42.5
text ink "*": 64 36 6
text ink "=": 104 36 6
= Input image: 10 20
= Sliding window: 37 56
= Filter weights: 83 29
= Feature map: 147 25
= Edge found: 127 62

@ Transformer block | transformer layer, transformer encoder
about attention mixes the words, then each is processed
words attention, token, embedding, residual, feed forward
box blue light: 50 76 60 10 2
text ink "word vectors": 80 81 4
box coral light: 50 58 60 10 2
text ink "self-attention": 80 63 4
box gold light: 50 44 60 10 2
text ink "add and normalise": 80 49 4
box green light: 50 26 60 10 2
text ink "feed forward": 80 31 4
box gold light: 50 12 60 10 2
text ink "add and normalise": 80 17 4
arrow ink w1: 80 76, 80 68
arrow ink w1: 80 58, 80 54
arrow ink w1: 80 44, 80 36
arrow ink w1: 80 26, 80 22
arrow ink w1: 80 12, 80 3
line violet w1: 80 72, 36 72, 36 49
arrow violet w1: 36 49, 50 49
line violet w1: 80 40, 36 40, 36 17
arrow violet w1: 36 17, 50 17
flow violet: 80 72, 36 72, 36 49, 50 49
flow violet: 80 40, 36 40, 36 17, 50 17
= Input words: 108 81
= Words look around: 108 63
= Shortcut path: 36 60
= Keeps values steady: 108 49
= Per-word network: 108 31
= Output vectors: 80 4

@ CMOS inverter | not gate circuit, cmos gate
about two opposite transistors flip a one to zero
words pmos, nmos, inverter, supply, logic, switch
line red w2: 56 6, 112 6
line ink w1.4: 92 6, 92 18
line ink w1.4: 92 18, 78 18, 78 34, 92 34
line ink w2.4: 72 18, 72 34
circle white: 68.6 26 3
line ink w1.4: 92 34, 92 56
line ink w1.4: 92 56, 78 56, 78 72, 92 72
line ink w2.4: 72 56, 72 72
line ink w1.4: 92 72, 92 82
line ink w1.4: 82 82, 102 82
line ink w1.4: 86 85, 98 85
line ink w1.4: 89 88, 95 88
line ink w1.4: 65.6 26, 52 26, 52 64, 72 64
line ink w1.4: 26 45, 52 45
line ink w1.4: 92 45, 134 45
ball ink: 52 45 1.6
ball ink: 92 45 1.6
circle blue light: 20 45 8
circle gold light: 140 45 8
text ink "1": 20 45 5
text ink "0": 140 45 5
flow blue: 92 45, 92 82
flow gold: 28 45, 52 45, 52 64, 72 64
= Supply voltage: 108 6
= PMOS (off): 84 18
= NMOS (on): 84 72
= Input: 12 45
= Output: 148 45
= Joined gates: 52 34
= Ground: 98 85

@ Diode | pn junction, rectifier
about a one-way valve for electric current
words anode, cathode, junction, depletion layer, forward bias
line silver w2: 8 26, 44 26
line silver w2: 116 26, 152 26
box black: 44 14 72 24 5
box silver: 96 14 8 24 0
text ink "A": 12 19 5
text ink "K": 148 19 5
arrow coral w1.4: 10 7, 60 7
flow blue: 152 26, 116 26
flow coral: 8 26, 44 26
box rose light: 30 52 42 26 1
box cyan light: 88 52 42 26 1
box grey pale: 72 52 16 26 0
text ink "p side": 44 74 4
text ink "n side": 116 74 4
circle white x3 10,0: 40 60 2.6
circle white x3 10,0: 40 67 2.6
dots blue dark: 109 62 13 14 1.1 8
text rose "-": 76 58 6
text rose "-": 76 65 6
text rose "-": 76 72 6
text blue "+": 84 58 5
text blue "+": 84 65 5
text blue "+": 84 72 5
line silver w2: 14 65, 30 65
line silver w2: 130 65, 146 65
= Current direction: 30 7
= Anode: 20 26
= Cathode band: 100 16
= Cathode: 140 26
= Holes: 40 60
= Depletion layer: 80 77
= Electrons: 112 60

@ LED | light emitting diode
about current through a tiny chip gives light
words led, anode, cathode, chip, lens, photon
svg red light clear: M56 62 L56 30 A24 24 0 0 1 104 30 L104 62 Z
box red clear: 52 62 56 6 1
glow yellow pulse4: 70 33 14
svg silver: M62 36 L68 40 L74 40 L80 36 L76 48 L73 48 L73 68 L68 68 L68 48 L66 46 Z
svg silver: M86 38 L96 38 L96 44 L93 46 L93 68 L88 68 L88 46 L86 44 Z
box gold: 68.5 37 5 3 0
curve gold w.7: 71 37, 78 24, 86 30, 90 38
line silver w2.4: 70.5 68, 70.5 82
line silver w2.4: 90.5 68, 90.5 88
wave gold w.8: 62 24 44 10 2 3
wave gold w.8: 56 34 34 32 2 3
wave gold w.8: 78 18 78 3 2 2
flow blue: 90.5 88, 90.5 46, 90 38, 86 30, 78 24, 71 38, 70.5 82
= Light out: 44 10
= Dome lens: 101 20
= Bond wire: 82 27
= Light chip: 70 38
= Anvil (cathode side): 65 42
= Post (anode): 94 42
= Short leg, minus: 70.5 78
= Long leg, plus: 90.5 82

@ Breadboard | solderless board, prototyping board
about holes joined in hidden strips, no soldering
words breadboard, rail, strip, component, jumper wire
box cream: 10 4 140 82 3
line red w.8: 18 9, 142 9
line blue w.8: 18 21, 142 21
box grey light: 14 49 132 5 1
circle iron x21 6,0: 20 12 1.1
circle iron x21 6,0: 20 18 1.1
circle iron x21 6,0: 20 27 1.1
circle iron x21 6,0: 20 32 1.1
circle iron x21 6,0: 20 37 1.1
circle iron x21 6,0: 20 42 1.1
circle iron x21 6,0: 20 47 1.1
circle iron x21 6,0: 20 56 1.1
circle iron x21 6,0: 20 61 1.1
circle iron x21 6,0: 20 66 1.1
circle iron x21 6,0: 20 71 1.1
circle iron x21 6,0: 20 76 1.1
circle iron x21 6,0: 20 81 1.1
box green pale clear: 30.2 25 3.6 24 1
box gold light clear: 16 10 128 4 1
tube silver w1: 56 37, 62 37
tube silver w1: 80 37, 86 37
box sand: 62 34 18 6 3
line red w1.4: 66 34, 66 40
line violet w1.4: 69 34, 69 40
line brown w1.4: 72 34, 72 40
box black: 96 45 20 13 1
text white "IC": 106 51.5 3.6
line silver w1.2: 98 45, 98 42
line silver w1.2: 98 58, 98 61
line silver w1.2: 104 45, 104 42
line silver w1.2: 104 58, 104 61
line silver w1.2: 110 45, 110 42
line silver w1.2: 110 58, 110 61
line silver w1.2: 116 45, 116 42
line silver w1.2: 116 58, 116 61
curve red w1.6: 56 12, 50 22, 56 32
curve blue w1.6: 116 61, 130 76, 128 18
flow gold: 56 32, 56 37, 86 37
= Power rail: 144 12
= Five joined holes: 32 27
= Centre gap: 40 51.5
= Resistor: 75 35
= Chip across gap: 114 56
= Jumper wire: 126 73

@ Resistor colour bands | resistor color code
about coloured rings spell the value in ohms
words resistor, ohm, band, multiplier, tolerance
tube silver w2: 6 40, 40 40
tube silver w2: 120 40, 154 40
svg sand: M38 28 Q48 18 58 28 L102 28 Q112 18 122 28 L122 52 Q112 62 102 52 L58 52 Q48 62 38 52 Z
box yellow flat: 58 28.3 7 23.4 0
box violet flat: 72 28.3 7 23.4 0
box red flat: 86 28.3 7 23.4 0
box gold flat: 110 23.6 6 32.8 0
box yellow: 24 68 26 12 2
text ink "4": 37 74 4.4
box violet: 52 68 26 12 2
text white "7": 65 74 4.4
box red: 80 68 26 12 2
text white "x100": 93 74 4.4
box gold: 108 68 26 12 2
text ink "5%": 121 74 4.4
line grey w.6: 61.5 51.7, 37 68
line grey w.6: 75.5 51.7, 65 68
line grey w.6: 89.5 51.7, 93 68
line grey w.6: 113 56.4, 121 68
text ink "4.7 kilo-ohm": 80 9 6
flow blue: 6 40, 40 40
flow blue: 120 40, 154 40
= First digit: 61.5 30
= Second digit: 75.5 30
= Multiplier: 89.5 30
= Tolerance: 113 25
= Lead wire: 14 40
= Ceramic body: 102 45
`;
