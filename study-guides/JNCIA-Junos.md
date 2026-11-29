# JNCIA-Junos (JN0-106) Study Guide

A rapid-review list of facts, figures, and commands, organized by exam objective. Test yourself in the [practice app](https://bbartik.github.io/juniper-practice-exams/).

> Original study notes. Not affiliated with Juniper, and no real exam content. Verify anything you're unsure of in the Juniper TechLibrary (links at the bottom).

> **How to read the config snippets**
> - **Untested:** the snippets are illustrative. They have **not** been lab-validated on a specific platform or release. Syntax and support vary by platform (EX, QFX, MX, SRX) and Junos release, so check Feature Explorer and the docs for your box.
> - **Literal vs placeholder:** text in a code block is literal CLI, *except* `<angle-bracket>` items, which are placeholders you replace. Lines or trailing text starting with `#` are explanations, not CLI. In prose, *A or B* means choose one. A `|` inside a code block is always the real Junos pipe.
> - **Example values:** addresses are from documentation ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 per RFC 5737; 2001:db8::/32 per RFC 3849) or private space. UPPER-CASE names (policies, filters, instances) are user-chosen.
> - **Version-sensitive claims** are flagged with *(platform/release dependent)*.

## Contents
0. [Exam at a glance](#0-exam-at-a-glance)
1. [Networking Fundamentals](#1-networking-fundamentals)
2. [Junos OS Fundamentals](#2-junos-os-fundamentals)
3. [User Interfaces](#3-user-interfaces)
4. [Configuration Basics](#4-configuration-basics)
5. [Operational Monitoring and Maintenance](#5-operational-monitoring-and-maintenance)
6. [Routing Fundamentals](#6-routing-fundamentals)
7. [Routing Policy and Firewall Filters](#7-routing-policy-and-firewall-filters)
8. [Coming from Cisco IOS-XE](#8-coming-from-cisco-ios-xe)
9. [Prediction exercises](#9-prediction-exercises)
10. [Numbers to memorize](#10-numbers-to-memorize)
11. [Sources](#11-sources)

---

## 0. Exam at a glance

| Item | Value |
|---|---|
| Exam code | **JN0-106**. Juniper's certification news: JN0-105 reached end of life on **April 5, 2026**, and the new exam started **April 6, 2026**. |
| Format | 65 multiple-choice questions |
| Time | 90 minutes |
| Delivery | Pearson VUE (test center or online) |
| Software basis | Junos OS 21.2 |
| Cost | ~$200 USD (third-party source; check Pearson VUE for your region) |
| Validity | 3 years |
| Passing score | Not published. Juniper's own practice test uses 70% but says that isn't necessarily the live passing score. |
| Prerequisite | None |
| Where it fits | The associate-level certification for Juniper's **Enterprise Routing & Switching**, **Service Provider Routing & Switching**, and **Data Center** tracks. Other tracks (security, for example) have their own associate exams. |

**The seven objectives:** Networking Fundamentals · Junos OS Fundamentals · User Interfaces · Configuration Basics · Operational Monitoring and Maintenance · Routing Fundamentals · Routing Policy and Firewall Filters

---

## 1. Networking Fundamentals

### OSI vs TCP/IP
| OSI layer | Name | PDU | Examples | Device |
|---|---|---|---|---|
| 7 | Application | Data | HTTP, DNS, SSH | — |
| 6 | Presentation | Data | TLS, encoding | — |
| 5 | Session | Data | sessions | — |
| 4 | Transport | Segment / datagram | TCP, UDP | Firewall (stateful) |
| 3 | Network | Packet | IPv4, IPv6, ICMP, OSPF | **Router** |
| 2 | Data link | Frame | Ethernet, 802.1Q, ARP* | **Switch**, bridge |
| 1 | Physical | Bits | cabling, optics | Hub, repeater |

TCP/IP model: Application (L5–7) · Transport (L4) · Internet (L3) · Network Access / Link (L1–2). *ARP sits between L2 and L3.

### Collision vs broadcast domains
| Device | Collision domains | Broadcast domains |
|---|---|---|
| Hub / repeater | 1 for the whole hub | 1 |
| Switch (one VLAN) | 1 **per port** | 1 |
| Switch (multiple VLANs) | 1 per port | 1 **per VLAN** |
| Router | 1 per interface | 1 **per interface** |

- **Switches break up collision domains. Routers (and VLANs) break up broadcast domains.**
- Full-duplex links have no collisions. CSMA/CD only matters on half-duplex links.

### Ethernet / Layer 2
- MAC address: **48 bits**. The first 24 bits are the OUI (vendor). Broadcast address: `FF:FF:FF:FF:FF:FF`.
- A switch **learns source MACs** and forwards based on the destination MAC. It **floods** unknown unicast, broadcast, and (by default) multicast frames.
- Standard MTU **1500** bytes (payload). Max frame 1518 bytes, or 1522 with an 802.1Q tag.
- 802.1Q tag = **4 bytes**. VLAN ID = **12 bits** (usable VLANs **1–4094**).
- **ARP** maps a known IPv4 address to a MAC address, using a broadcast request and a unicast reply. IPv6 uses **NDP** (ICMPv6) instead.

### Layer 4
| | TCP | UDP |
|---|---|---|
| Connection | Connection-oriented (**3-way handshake**: SYN → SYN-ACK → ACK) | Connectionless |
| Reliability | Sequence numbers, ACKs, retransmission, windowing | Best effort |
| Header | 20 bytes minimum | 8 bytes |
| IP protocol number | **6** | **17** |

Other IP protocol numbers: ICMP **1**, OSPF **89**, GRE 47, ESP 50, AH 51.

### Common ports
| Port | Service | Port | Service |
|---|---|---|---|
| 20/21 TCP | FTP | 123 UDP | NTP |
| 22 TCP | SSH | 161/162 UDP | SNMP / traps |
| 23 TCP | Telnet | 179 TCP | **BGP** |
| 25 TCP | SMTP | 443 TCP | HTTPS |
| 53 UDP/TCP | DNS | 514 UDP | Syslog |
| 67/68 UDP | DHCP server/client | 830 TCP | NETCONF over SSH |
| 69 UDP | TFTP | 80 TCP | HTTP |

### IPv4 addressing
- 32 bits, written as four dotted-decimal octets.
- Private (RFC 1918): **10.0.0.0/8**, **172.16.0.0/12**, **192.168.0.0/16**
- Loopback **127.0.0.0/8** · Link-local (APIPA) **169.254.0.0/16** · Multicast **224.0.0.0/4** · Limited broadcast 255.255.255.255
- Classful (legacy): A 1–126 (/8), B 128–191 (/16), C 192–223 (/24), D 224–239 (multicast), E 240–255 (reserved)

### Subnetting cheat sheet
| Prefix | Mask | Addresses | Usable hosts | Block size (in the interesting octet) |
|---|---|---|---|---|
| /24 | 255.255.255.0 | 256 | 254 | 256 |
| /25 | .128 | 128 | 126 | 128 |
| /26 | .192 | 64 | 62 | 64 |
| /27 | .224 | 32 | **30** | 32 |
| /28 | .240 | 16 | 14 | 16 |
| /29 | .248 | 8 | 6 | 8 |
| /30 | .252 | 4 | **2** (point-to-point) | 4 |
| /31 | .254 | 2 | 2 (RFC 3021 P2P) | 2 |
| /32 | .255 | 1 | 1 (host route / loopback) | 1 |

- Usable hosts = 2^(host bits) − 2, for **/30 and shorter** prefixes only. **Exceptions:** a **/31** on a point-to-point link uses both addresses (RFC 3021; no network or broadcast address), and a **/32** is a single host route (loopbacks, host routes). Don't apply the −2 to either.
- **Summarization:** find the common leading bits. Example: 192.168.16.0/24 through 192.168.19.0/24 → **192.168.16.0/22** (4 networks; 16 is divisible by 4).
- **Longest prefix match:** the most specific matching route wins, regardless of preference or protocol. Check whether the address actually falls inside each prefix. For example, 10.1.1.0/25 does *not* contain 10.1.1.200.

### IPv6 essentials
- **128 bits**, eight 16-bit hex groups. Drop leading zeros in each group; `::` replaces **one** run of all-zero groups.
- `::/128` unspecified · `::1/128` loopback · `fe80::/10` link-local · `fc00::/7` unique local · `2000::/3` global unicast · `ff00::/8` multicast
- **No broadcast.** Multicast and anycast replace it. LAN subnets are normally **/64**. EUI-64 builds the interface ID from the MAC by inserting FFFE and flipping the U/L bit.
- Junos family: `family inet6`. Routing table: `inet6.0`.

---

## 2. Junos OS Fundamentals

### Design philosophy
- **One OS** across routing, switching, and security platforms, with a single source code base and a modular design.
- Each major function runs as a separate **daemon (process)** with protected memory, so one failing process doesn't crash the system.
- Classic **Junos OS runs on FreeBSD**. **Junos OS Evolved runs on Linux.**

### Control plane vs forwarding plane
| Routing Engine (RE) — control plane | Packet Forwarding Engine (PFE) — forwarding plane |
|---|---|
| Runs routing protocols, CLI, management, and chassis processes | ASIC-based forwarding of transit traffic |
| Builds the **routing table** (all routes) | Holds a copy of the **forwarding table** (active routes only) |
| Builds the forwarding table and pushes it to the PFE | Applies firewall filters, policers, CoS |
| Handles **exception traffic** | Forwards **transit traffic** without involving the RE |

- Benefit: because the PFE forwards on its own copy of the forwarding table, control-plane work (route churn, CLI sessions, logging) **has less direct impact on transit forwarding**. It isn't immunity: RE resource exhaustion, slow convergence (the FIB can only be as current as the RE makes it), exception-traffic floods, and hardware or software faults can still affect forwarding.
- The RE and PFE are connected by an internal link. Exception traffic to the RE is typically **policed/rate-limited** to protect the RE. The mechanism and defaults are *(platform/release dependent)*.

### Traffic types
- **Transit traffic:** enters one interface and leaves another. Forwarded entirely in the PFE.
- **Exception traffic:** must be handled by the RE. Includes:
  - **Local / host-bound traffic** addressed to the device: SSH, Telnet, SNMP, NTP, ping to the device, **routing protocol packets** (OSPF hellos, BGP)
  - Packets with **IP options**
  - Traffic needing an **ICMP response**, e.g. **TTL expired** or destination unreachable

### Key daemons
| Daemon | Job |
|---|---|
| **rpd** | Routing protocol daemon: OSPF, BGP, IS-IS, RIP, static. Maintains routing tables. |
| **mgd** | Management daemon: CLI sessions and the configuration database |
| **chassisd** | Chassis daemon: hardware detection and environment monitoring |
| **dcd** | Device control daemon: interface configuration |
| **snmpd** | SNMP |

### Config file locations (classic Junos; Junos OS Evolved differs)
- Active config: `/config/juniper.conf.gz`
- Rollbacks 1–3: `/config/juniper.conf.{1..3}.gz` · Rollbacks 4–49: `/var/db/config/`
- Logs: `/var/log/` (default system log file is `messages`)
- Software images: put them in `/var/tmp/`

---

## 3. User Interfaces

### Ways to manage a Junos device
- **CLI** over console, SSH, or Telnet. Out-of-band management port: `fxp0`, `em0`, or `me0` (by platform). EX virtual management interface: `vme`.
- **J-Web:** on-box browser GUI (HTTP/HTTPS)
- **Automation:** NETCONF/XML API (TCP 830), Junos REST API, PyEZ (Python), Ansible, SLAX/Python on-box scripts
- Central management: Junos Space, Mist (cloud)

### Logging in and modes
| Situation | Prompt | Notes |
|---|---|---|
| Logged in as **root** | `root@host%` | Unix shell. Type **`cli`** to start the CLI. |
| Operational mode | `user@host>` | Monitor, troubleshoot, `show`, `ping`, `request`, `file` |
| Configuration mode | `user@host#` | Enter with `configure`. The banner shows the hierarchy, e.g. `[edit]`. |

- Non-root users go straight into the CLI (operational mode).
- Run an operational command from config mode with **`run`**: `run show interfaces terse`

### Forms of `configure`
| Command | Behavior |
|---|---|
| `configure` | Shared candidate. Everyone sees and commits everyone's changes. |
| `configure private` | **Each user gets a private copy**. On commit, Junos merges your changes into a fresh copy of the candidate and commits it. The commit **fails if the shared candidate is locked or has uncommitted changes made since your private copy was created**. Junos also warns or refuses to enter private mode while the shared database has uncommitted changes. |
| `configure exclusive` | **Locks** the candidate. Other users can't commit. If you exit without committing, your uncommitted changes are discarded. |

- `status` (config mode) shows who else is editing.

### Moving around the hierarchy
| Command | Action |
|---|---|
| `edit <path>` | Move down to a hierarchy level (creates it if needed) |
| `up` / `up n` | Up one level / n levels |
| `top` | Jump to `[edit]` (top of the hierarchy) |
| `exit` | Up one level. At `[edit]`, leaves config mode. |
| `exit configuration-mode` | Leave config mode from anywhere |
| `top show ...` / `top set ...` | Run a command as if from the top |

### Command completion and help
- **Spacebar** completes **command keywords**.
- **Tab** completes keywords **and user-defined names** (interfaces, policy names, filter names, users).
- `?` lists possible completions.
- `help topic <x>`, `help reference <x>`, `help apropos <string>`

### Emacs-style editing keys
| Keys | Action | Keys | Action |
|---|---|---|---|
| Ctrl-A | Start of line | Ctrl-E | End of line |
| Ctrl-B / Ctrl-F | Back / forward one char | Esc-B / Esc-F | Back / forward one word |
| Ctrl-W | Delete word before the cursor | Ctrl-K | Delete to end of line |
| Ctrl-U / Ctrl-X | Delete entire line | Ctrl-P / Ctrl-N | Previous / next command in history |
| Ctrl-L | Redraw line | Esc-. | Insert the last word of the previous command |

### Pipe ( | ) filters
| Filter | Does |
|---|---|
| `match <regex>` | Show only matching lines |
| `except <regex>` | Hide matching lines |
| `find <regex>` | Start output at the first match |
| `count` | Count lines |
| `last <n>` | Show the end of the output |
| `no-more` | Don't paginate |
| `display set` | Show config as set commands (`display set relative` = relative to the current level) |
| `display xml` / `display json` | XML or JSON (great for building automation) |
| `display detail` | Config with statement help text |
| `display inheritance` | Show values inherited from configuration groups |
| `compare` | `show configuration \| compare rollback n` |
| `save <file>` | Save output to a file |
| `hold` / `trim n` / `resolve` | Hold at the more prompt / trim columns / resolve IPs to names |

- Combine filters: `show log messages | match error | last 20`
- At the `---(more)---` prompt: Space = next page, Enter = next line, `/string` = search, `m` = match, `e` = except, `q` = quit, `h` = help.
- `set cli screen-length 0` turns off paging for the session.

### Useful config-mode editing commands
| Command | Use |
|---|---|
| `show` | Show the candidate at the current level |
| `show \| compare` | **Diff candidate vs active** (`+` added, `-` removed) |
| `delete` | Remove a statement |
| `deactivate` / `activate` | Keep the statement but mark it `inactive:` (ignored on commit) / restore it |
| `copy` / `rename` | Clone or rename, e.g. `copy interfaces ge-0/0/1 to ge-0/0/2` |
| `insert` | Reorder terms (`insert term X before term Y`). Essential for policies and filters. |
| `annotate` | Add a comment to a statement (`/* ... */`) |
| `wildcard delete` | Delete matching items with a regex |
| `replace pattern X with Y` | Global find and replace in the candidate |

---

## 4. Configuration Basics

### The commit model
- You edit the **candidate configuration**. Nothing takes effect until you run **`commit`**, which makes it the **active configuration**.
- On commit, the previous active config becomes **rollback 1**, and older rollbacks shift up by one.
- Junos stores **50 configs**: **rollback 0** (active) through **rollback 49**.

| Command | Effect |
|---|---|
| `commit` | Check and activate |
| `commit check` | **Syntax and semantic check only.** Doesn't activate. |
| `commit confirmed <n>` | Activate, but **auto-rollback** unless confirmed (by running `commit` or `commit check` again). **Default 10 minutes**, range 1–65,535. Great for remote changes. |
| `commit and-quit` | Commit and leave config mode |
| `commit comment "text"` | Record a comment in the commit history |
| `commit at <time>` | Schedule the commit |
| `commit synchronize` | Commit on both REs (dual-RE systems) |

### Rollback
| Command | Effect |
|---|---|
| `rollback 0` | **Discard uncommitted changes.** The candidate goes back to the active config. |
| `rollback n` | Load rollback *n* into the **candidate**. You must **commit** to activate it. |
| `rollback ?` | List rollbacks with timestamps and users |
| `show system rollback n` / `show system rollback compare n m` | View or diff rollbacks (operational mode) |
| `show system commit` | Commit history (who, when, how) |

### Rescue configuration
- A known-good config used for recovery. It doesn't age out like rollbacks.
- Save: `request system configuration rescue save` (saves the **most recently committed** config). Delete: `request system configuration rescue delete`
- Restore: `rollback rescue` then `commit`.
- Some platforms have a config/reset button that can load the rescue config (short press) or wipe to factory default (long press). Whether a button exists and how it behaves is *(platform dependent)*, so check that model's hardware guide.

### Loading and saving configs
| Command | Effect |
|---|---|
| `load merge <file\|terminal>` | **Combine** with the candidate. Incoming statements win conflicts. |
| `load override <file>` | **Replace the entire** candidate |
| `load replace <file>` | Replace only sections tagged `replace:` |
| `load set <file\|terminal>` | Apply a list of `set` commands line by line |
| `load update` | Like override, but only changed statements are marked changed |
| `load factory-default` | Load the factory-default config into the candidate (you still commit it). On EX switches, the docs say the root-authentication setting is retained. See "Factory reset" below. |
| `... relative` | Load at the current hierarchy level |
| `save <file>` | Save the candidate (from the current level) to a file |

### First-time setup
- Factory default: log in as **root** with **no password**. Junos **won't commit until root authentication is set**:
  - `set system root-authentication plain-text-password` (it prompts and stores the password encrypted)
- Typical initial config:
```
set system host-name R1
set system domain-name lab.local
set system name-server 192.0.2.53
set system time-zone America/Los_Angeles
set system ntp server 192.0.2.123
set system services ssh
set system login user admin class super-user authentication plain-text-password
set interfaces fxp0 unit 0 family inet address 10.0.0.1/24     # mgmt port (me0/em0/vme on some platforms)
set system syslog file messages any notice
```
### Factory reset: two different tools
| | `load factory-default` (config mode) | `request system zeroize` (operational mode) |
|---|---|---|
| What it does | Replaces the candidate with the factory-default config | Removes all configuration and user-created files (including logs), resets key values, and **reboots** to the factory default |
| Needs a commit? | Yes. Root authentication must be present to commit (on EX, the docs say the existing root password is retained). | No. The box reboots. |
| Scope | The local candidate | Broadcast to **both REs** on dual-RE systems. In an EX/QFX Virtual Chassis, it acts **only on the member you run it on**. |
| After | Management access stays as configured | Management config is gone. Plan for **console access**. |
- Juniper recommends taking a `request system snapshot` before zeroizing. `request system zeroize media` makes the erased data unrecoverable *(platform dependent)*.

### Interfaces
- **Naming:** `type-fpc/pic/port.unit`, e.g. **`ge-0/0/1.0`** = Gigabit Ethernet, FPC 0, PIC 0, port 1, logical unit 0.
- Common types: `ge` 1G · `xe` 10G · `et` 25/40/100G+ · `ae` aggregated Ethernet (LAG) · `lo0` loopback · `fxp0`/`em0`/`me0` management · `vme` (EX virtual mgmt) · `irb` integrated routing and bridging · `st0` secure tunnel (SRX) · `gr` GRE · `ip` IP-in-IP · `lt` logical tunnel · `dsc` discard
- **Physical** properties (MTU, speed, duplex, description, `disable`) go on the interface. **Protocol families and addresses go on a logical unit.** Even a simple routed port needs `unit 0`.
- Families: `inet` (IPv4), `inet6`, `ethernet-switching` (L2 on EX/QFX), `mpls`, `iso`
```
set interfaces ge-0/0/1 description "to R2"
set interfaces ge-0/0/1 unit 0 family inet address 10.0.12.1/24
set interfaces ge-0/0/1 unit 0 family inet6 address 2001:db8:12::1/64
set interfaces lo0 unit 0 family inet address 192.168.255.1/32
set interfaces ge-0/0/2 vlan-tagging
set interfaces ge-0/0/2 unit 100 vlan-id 100 family inet address 10.100.0.1/24
set interfaces ge-0/0/3 disable                     # admin down
set interfaces interface-range ACCESS member-range ge-0/0/10 to ge-0/0/20
```
- An interface can have multiple addresses. Use `preferred` (source for the subnet) and `primary` (source for broadcast and multicast).
- Loopback: if no router ID is configured, Junos normally picks the lo0 address (see "Router ID" in section 6). A lo0 filter protects the RE.

### Users and login classes
| Predefined class | Permissions |
|---|---|
| **super-user** | `all` |
| **operator** | clear, network, reset, trace, view |
| **read-only** | view |
| **unauthorized** | none |

- You **can't modify predefined classes**, but you can create custom ones. Each user gets exactly **one** class.
- Permission flags: the plain form (`interface`) is read-only, and the `-control` form (`interface-control`) is read/write.
- Custom class options: `permissions`, `allow-commands` / `deny-commands`, `allow-configuration` / `deny-configuration` (regex), `idle-timeout`.
```
set system login class NOC permissions [ view view-configuration ] idle-timeout 15
set system login user alice uid 2001 class NOC authentication plain-text-password
set system authentication-order [ radius password ]
set system radius-server 192.0.2.10 secret "s3cret"
```
- **authentication-order** (verified against Juniper's "Authentication Order" doc):
  - No `authentication-order` configured → local passwords only.
  - Remote servers **don't respond** → Junos **always** falls back to local password authentication as a last resort, even if `password` isn't listed.
  - Remote servers **reject** the user → local is tried **only if `password` is in the order** (e.g. `[ radius password ]`). Otherwise the login fails.
  - *(Release dependent)* Junos OS Evolved 20.4R1 and earlier tried local even after a reject when `password` wasn't listed.

### Syslog
- Default system log: `/var/log/messages`. Severities, most to least severe: **emergency, alert, critical, error, warning, notice, info, debug** (`any` = all).
```
set system syslog file messages any notice
set system syslog file interactive-commands interactive-commands any
set system syslog host 192.0.2.50 any warning
```

### Configuration groups (inheritance)
```
set groups GE-MTU interfaces <ge-*> mtu 9192
set apply-groups GE-MTU
```
- View with `show | display inheritance`. Settings configured directly override inherited ones.

### Config archival
```
set system archival configuration transfer-on-commit
set system archival configuration archive-sites "scp://user@192.0.2.20:/configs" password "x"
```

---

## 5. Operational Monitoring and Maintenance

### Everyday show commands
| Command | Shows |
|---|---|
| `show version` | Hostname, model, Junos version |
| `show interfaces terse` | **Quick status:** admin/link, family, address for every interface |
| `show interfaces ge-0/0/1 detail` or `show interfaces ge-0/0/1 extensive` | Counters and errors (`extensive` = everything, including error counters) |
| `show interfaces descriptions` | Interface descriptions |
| `show chassis hardware` | Inventory and **serial numbers** |
| `show chassis environment` | Temperatures, fans, power |
| `show chassis alarms` / `show system alarms` | Hardware / software alarms |
| `show chassis routing-engine` | RE CPU, memory, uptime |
| `show system uptime` | Boot time, last config time |
| `show system users` | Who's logged in |
| `show system processes extensive` | Process CPU and memory (like `top`) |
| `show system storage` | Disk usage |
| `show system license` | Licenses |
| `show log messages` | Main system log |
| `show route` | Routing table |
| `show arp` / `show ipv6 neighbors` | ARP / NDP tables |
| `show ethernet-switching table` | MAC table (EX/QFX) |
| `show ntp associations` / `show ntp status` | NTP peers / sync state |

### Real-time monitoring
| Command | What it does |
|---|---|
| `monitor interface ge-0/0/1` | **Live counters and rates** for one interface, updating every second (`monitor interface traffic` = all interfaces) |
| `monitor traffic interface ge-0/0/1` | **Packet capture (tcpdump-style) of traffic to/from the RE only.** Transit traffic isn't shown. Options: `count`, `matching "tcp port 22"`, `detail`, `no-resolve`, `write-file` |
| `monitor start <logfile>` / `monitor stop` | Tail a log file live in your session |
| `monitor list` | Which files you're monitoring |

### Connectivity tools
```
ping 10.0.12.2 count 5 rapid source 192.168.255.1
ping 10.0.12.2 size 1472 do-not-fragment       # MTU testing
ping 10.0.12.2 routing-instance CUST-A
traceroute 10.0.12.2 source 192.168.255.1
ssh / telnet <host>                              # from the Junos CLI
```
- `ping rapid` prints `!` for each reply and `.` for each timeout.

### Traceoptions (debugging)
```
set protocols ospf traceoptions file ospf-trace size 1m files 3
set protocols ospf traceoptions flag hello
show log ospf-trace
clear log ospf-trace
```
- Traceoptions write to `/var/log/<file>`. Turn them off (`deactivate`/`delete`) when you're done.

### Files
| Command | Use |
|---|---|
| `file list /var/log` | List files |
| `file show /var/log/messages` | View a file |
| `file copy <src> <dst>` | Copy (local, ftp://, scp://, http://) |
| `file delete <file>` / `file rename` | Delete / rename |
| `file archive source <f> destination <f.tgz> compress` | Archive |
| `request system storage cleanup` | Free disk space (lists files first, then asks) |

### Software upgrades
1. Copy the image to **`/var/tmp/`** (`file copy scp://... /var/tmp/`).
2. **`request system software add /var/tmp/<package>`** (options: `validate`, `no-copy`, `reboot`, `force`).
3. Reboot to activate: `request system reboot`.
- Other: `request system halt`, `request system power-off`, `request system software rollback` (back to the previous image).
- `request system snapshot` copies the current software and config to backup media or an alternate partition, for recovery.
- `request support information` collects output for JTAC.

### Root password recovery (classic Junos)
- Needs **physical console access**. Not possible remotely, and blocked if the console is set to `insecure`.
1. Console in and reboot or power-cycle.
2. Interrupt the boot (press Space at the loader) and boot to **single-user mode** (`boot -s`, or the **Recovery** menu option on newer FreeBSD-based images).
3. At the prompt, type **`recovery`**.
4. `configure` → `set system root-authentication plain-text-password` → `commit` → exit and reboot.
- This resets only the root password, not the rest of the config.

### NTP
```
set system ntp server 192.0.2.123 prefer
set system ntp boot-server 192.0.2.123       # used once at boot (not on Junos Evolved)
set date ntp 192.0.2.123                      # operational: one-time sync
show ntp associations                         # * = currently selected peer
show ntp status
```

### SNMP (basics)
```
set snmp community public authorization read-only
set snmp trap-group TRAPS targets 192.0.2.60
```

---

## 6. Routing Fundamentals

### Routing table vs forwarding table
- **Routing table (RIB):** every route from every source, active and inactive, on the RE. `show route`
- **Forwarding table (FIB):** **active routes only**, pushed to the PFE. `show route forwarding-table`
- In `show route` output: `*` = **active** route, `+` = active, `-` = last active. Routes show as `[Protocol/Preference]`, e.g. `[OSPF/10]`.

### Default routing tables
| Table | Holds |
|---|---|
| **inet.0** | IPv4 unicast |
| inet.1 | IPv4 multicast forwarding cache |
| inet.2 | IPv4 unicast for multicast RPF |
| **inet.3** | MPLS LSP next hops (BGP next-hop resolution) |
| **inet6.0** | IPv6 unicast |
| mpls.0 | MPLS label switching |
| *instance*.inet.0 | IPv4 unicast for a routing instance |

### Default route preference (lower wins)
| Source | Preference |
|---|---|
| **Direct / Local** | **0** |
| System routes | 4 |
| **Static** | **5** |
| Static LSP | 6 |
| RSVP LSP | 7 |
| LDP LSP | 9 |
| **OSPF internal** | **10** |
| IS-IS L1 / L2 internal | 15 / 18 |
| Redirects | 30 |
| **RIP** | **100** |
| **Aggregate / Generated** | **130** |
| **OSPF external (AS external)** | **150** |
| IS-IS L1 / L2 external | 160 / 165 |
| **BGP (EBGP and IBGP)** | **170** |

- Junos uses **170 for both EBGP and IBGP**. Cisco uses different values.
- Preference range: 0 through 4,294,967,295. Change it per protocol (`set protocols ospf preference 20`, `external-preference`) or per route.
- Route selection: lowest **preference** first, then protocol-specific tiebreakers (metric, etc.). **Longest prefix match always comes first** when forwarding, before preference is considered.

### Useful route commands
```
show route                                   # all tables
show route table inet.0
show route 10.1.1.1                          # longest match for an address
show route 10.1.1.0/24 exact
show route protocol static
show route protocol ospf
show route protocol bgp
show route 10.1.1.0/24 detail                # detail and extensive show why a route
show route 10.1.1.0/24 extensive             # is or isn't active (Inactive reason)
show route terse
show route summary
show route forwarding-table destination 10.1.1.1
show route martians                          # addresses Junos ignores
show route instance                          # routing instances
```

### Static routes
```
set routing-options static route 0.0.0.0/0 next-hop 203.0.113.1
set routing-options static route 10.9.0.0/16 next-hop ge-0/0/1.0          # interface next hop (P2P)
set routing-options static route 10.8.0.0/16 discard                      # silent drop
set routing-options static route 10.7.0.0/16 reject                       # drop + ICMP unreachable
set routing-options static route 10.6.0.0/16 next-hop 10.0.0.9 resolve    # next hop not directly connected
set routing-options static route 0/0 next-hop 203.0.113.1
set routing-options static route 0/0 qualified-next-hop 198.51.100.1 preference 7   # floating backup
set routing-options static route 10.5.0.0/16 next-hop 10.0.12.2 no-readvertise
set routing-options static defaults preference 6                          # defaults for all static routes
```
- By default, a static next hop must be **directly connected**. Use `resolve` for recursive lookups.
- **`discard`** drops silently. **`reject`** drops and **sends ICMP unreachable**. `receive` sends the packet to the RE.
- **`qualified-next-hop`** gives each next hop its own preference or metric, so you get a primary and backup under one prefix.
- Static routes are active only if the next hop is reachable.

### Aggregate and generated routes
- **Aggregate route:** a summary that's active if **at least one contributing (more-specific) route** is active. The default next hop is **reject**. Preference **130**.
- **Generated route:** like an aggregate, but it uses the **next hop of the primary contributing route** (often used for a conditional default route). Preference **130**.
```
set routing-options aggregate route 172.16.0.0/16
set routing-options generate route 0.0.0.0/0
```

### Load balancing (ECMP)
- Juniper's docs describe **per-prefix** load balancing as the default: when the routing table has several equal-cost next hops, Junos installs **one** of them per prefix in the forwarding table (picked by a hash), spreading different prefixes across paths.
- To install all equal-cost next hops and balance per flow, export a `load-balance per-packet` policy to the forwarding table. Juniper calls the name a historical misnomer: on current platforms it's **per-flow** hashing.
- BGP also needs `multipath` to use several BGP paths. Hash fields, ECMP limits, and some switch platforms behave differently *(platform/release dependent)*, so check with `show route forwarding-table destination <prefix>`.
```
set policy-options policy-statement LB then load-balance per-packet
set routing-options forwarding-table export LB
```

### Routing instances
| Type | Use |
|---|---|
| **virtual-router** | Separate routing and forwarding tables. No RD/RT needed. The usual choice for lab and VRF-lite style isolation. On many EX models it's the main or only L3 instance type, but **EX9200 supports `vrf`** (L3VPN, EVPN-IRB). Support is *(platform/release dependent)*, so check Feature Explorer. |
| **vrf** | L3VPN (needs route-distinguisher, vrf-target) |
| forwarding | Filter-based forwarding |
| virtual-switch, vpls, evpn, mac-vrf, l2vpn | L2 services |
```
set routing-instances CUST-A instance-type virtual-router
set routing-instances CUST-A interface ge-0/0/3.0
set routing-instances CUST-A routing-options static route 0/0 next-hop 10.3.3.1
show route table CUST-A.inet.0
ping 10.3.3.1 routing-instance CUST-A
```

### Router ID and autonomous system
- **Router ID** (IPv4) selection order per Juniper's `router-id` reference:
  1. The configured `router-id`
  2. The instance's **first loopback address**, or its `primary` address if one is configured
  3. Otherwise, from local interface addresses, a non-point-to-point address is preferred over a point-to-point one
  4. From those, the **numerically lowest** address
- Older Junos docs describe this differently (e.g. "first interface to come online"), so **set it explicitly** for predictability: `set routing-options router-id 192.168.255.1`. Note the contrast with IOS, which prefers the *highest* loopback.
- `set routing-options autonomous-system 65001`

### OSPF quick reference
```
set protocols ospf area 0.0.0.0 interface ge-0/0/1.0
set protocols ospf area 0.0.0.0 interface lo0.0 passive
set protocols ospf area 0.0.0.0 interface ge-0/0/1.0 interface-type p2p
show ospf neighbor          # look for Full
show ospf interface
show ospf database
show route protocol ospf
```
- Areas are written in dotted-decimal (`0.0.0.0` = backbone). Hello/Dead timers default to 10/40s on broadcast and point-to-point links. IP protocol 89.
- Neighbor states (RFC 2328 §10.1): Down → (Attempt) → Init → 2-Way → ExStart → Exchange → Loading → Full
  - **Attempt** applies only to manually configured neighbors on **NBMA** networks.
  - **2-Way is a normal final state** between two DROthers on broadcast/NBMA segments. Routers go Full only with the DR and BDR. On point-to-point links, every neighbor should reach Full.
  - Stuck in ExStart or Exchange often means an MTU mismatch. Stuck in Init means hellos are one-way.
- OSPF's default **export** policy is reject. To advertise static or direct routes into OSPF, you need an export policy.

### BGP quick reference
```
set routing-options autonomous-system 65001
set protocols bgp group EBGP type external peer-as 65002 neighbor 10.0.12.2
set protocols bgp group IBGP type internal local-address 192.168.255.1 neighbor 192.168.255.2
show bgp summary            # Established = numbers in the State column
show bgp neighbor
show route receive-protocol bgp 10.0.12.2
show route advertising-protocol bgp 10.0.12.2
```
- TCP **179**. Preference **170**. By default, BGP advertises **active BGP routes only**. Static, direct, and IGP routes need an export policy. IBGP split horizon: routes learned from IBGP aren't re-advertised to other IBGP peers (unless the router is a route reflector).

---

## 7. Routing Policy and Firewall Filters

### Two different tools
| | Routing policy | Firewall filter |
|---|---|---|
| Acts on | **Routes** (control plane) | **Packets** (data plane) |
| Configured under | `[edit policy-options]` | `[edit firewall]` |
| Applied as | `import` / `export` under protocols, `forwarding-table export` | `input` / `output` under `interfaces ... family ...` |
| Runs on | RE (rpd) | PFE |
| If nothing matches | **Protocol's default policy** | **Implicit discard** |

### Import vs export (from the routing table's point of view)
- **Import:** protocol → **into** the routing table (filter or modify what's learned)
- **Export:** routing table → **out to** a protocol (control what's advertised), or to the forwarding table
- **Only active routes** are exported.
- The OSPF/IS-IS import policy can't block LSA flooding. It only filters external routes from the local routing table.

### Default policies
| Protocol | Default import | Default export |
|---|---|---|
| **BGP** | Accept all received BGP routes | Advertise **active BGP routes** to BGP peers (obeying IBGP split horizon) |
| **OSPF / IS-IS** | Accept all (can't block LSAs) | **Reject everything.** Routes are flooded by the link-state protocol itself, and redistribution needs a policy. |
| **RIP** | Accept all RIP routes | **Reject everything** (even RIP-learned routes need an export policy) |
| LDP | Accept, into inet.3 | Reject |

### Policy structure
```
set policy-options policy-statement EXPORT-STATIC term STATICS from protocol static
set policy-options policy-statement EXPORT-STATIC term STATICS from route-filter 10.0.0.0/8 orlonger
set policy-options policy-statement EXPORT-STATIC term STATICS then metric 50
set policy-options policy-statement EXPORT-STATIC term STATICS then accept
set policy-options policy-statement EXPORT-STATIC term REJECT-REST then reject
set protocols ospf export EXPORT-STATIC
```
- **Match conditions (`from`):** `protocol`, `route-filter`, `prefix-list`, `prefix-list-filter`, `neighbor`, `interface`, `area`, `as-path`, `community`, `tag`, `metric`, `family`, `next-hop`, `rib`
- **Flow-control actions:** **`accept`**, **`reject`** (terminating) · `next term` · `next policy`
- **Modifying actions (non-terminating):** `metric`, `preference`, `local-preference`, `community add|set|delete`, `as-path-prepend`, `next-hop`, `tag`, `load-balance per-packet`

### How a policy is evaluated
1. Terms run **top-down, in order**. Use `insert` to reorder.
2. A term matches only if **all** its `from` conditions match (**AND**). Multiple values for one condition are **OR**ed.
3. A term with **no `from`** matches **every** route.
4. When a matching term hits **`accept` or `reject`**, evaluation **stops**.
5. If a term only modifies (no terminating action), evaluation continues to the next term.
6. **Policy chain** (`export [ P1 P2 P3 ]`): if P1 doesn't decide, try P2, and so on.
7. If nothing in the chain decides, the **protocol's default policy** applies.
- Policy expressions: `export ( P1 && P2 )`, `( P1 || P2 )`, `( ! P1 )`
- Test a policy: `test policy EXPORT-STATIC 10.0.0.0/8`

### Route-filter match types
| Type | Matches (for `192.168.0.0/16 <type>`) |
|---|---|
| `exact` | Only 192.168.0.0/16 |
| `orlonger` | /16 **and** everything longer (/16–/32) |
| `longer` | Longer only (/17–/32). **Excludes the /16.** |
| `upto /24` | /16 through /24 |
| `prefix-length-range /18-/20` | Only /18 through /20 within 192.168/16 |
| `through 192.168.16.0/20` | A chain of prefixes from /16 down to the given one |
| `address-mask` | Bitwise mask match |

- With multiple route-filters in one term, Junos does a **longest match on the route-filter prefixes first**, then checks that filter's match type. If that check fails, the term doesn't match. It doesn't fall back to a shorter filter.
- `prefix-list` = exact matches on a reusable list. `prefix-list-filter <list> orlonger` = list plus a match type.

### Firewall filters (stateless)
- Stateless ACLs. They evaluate L3/L4 header fields per packet with no session tracking.
- Families: `inet` (IPv4), `inet6`, `ethernet-switching` (EX L2), `mpls`, `vpls`, `any`
- **Match conditions:** `source-address`, `destination-address`, `address`, `protocol`, `source-port`, `destination-port`, `port`, `icmp-type`, `tcp-flags`, `tcp-established`, `tcp-initial`, `is-fragment`/`fragment-offset`, `dscp`, `packet-length`, `prefix-list`
- **Terminating actions:** **`accept`**, **`discard`** (silent), **`reject`** (sends ICMP. Default type: **administratively-prohibited**. Options include `tcp-reset`, `host-unreachable`, …), `routing-instance` (filter-based forwarding)
- **Action modifiers (non-terminating):** `count <name>`, `log`, `syslog`, `policer <name>`, `sample`, `forwarding-class`, `loss-priority`
- **Flow control:** `next term`
- A term that matches with only modifiers (no terminating action) **implicitly accepts**.

### Firewall filter evaluation
1. Terms run top-down. The first term with a terminating action decides.
2. **AND** across different match conditions, **OR** within one condition's list, e.g. `destination-port [ 22 443 ]`.
3. A term with no `from` matches all packets.
4. **Implicit final term = discard.** No match means the packet is **dropped**. Add `term ALLOW-REST then accept` if needed.
5. A filter with **zero terms** discards everything.
6. An interface with **no filter applied** accepts everything.
- Multiple filters: `filter input-list [ F1 F2 ]` evaluates them in order, like one long filter.

### Protecting the Routing Engine
- Apply an **input filter on `lo0`**. It filters **traffic destined for the RE** that arrives on network (revenue) interfaces. Transit traffic isn't affected.
- Scope caveats *(platform/release dependent)*:
  - **Management port:** in classic Junos OS, the lo0 filter also applies to management-interface traffic. In **Junos OS Evolved it doesn't**, so you must apply a separate filter on the management interface.
  - **Routing instances:** instances can have their own lo0 units and filters. A filter on lo0.0 isn't automatically applied to other instances' units, so use an `apply-groups` pattern or explicit config. On EX switches other than EX9200, the docs say per-VRF loopback filtering isn't supported (filters apply to lo0 as a whole).
- **Allow what the RE needs** (SSH from management subnets, routing protocols, NTP, SNMP, ICMP, DNS replies, BFD), then discard the rest. Otherwise you'll break OSPF/BGP or lock yourself out. Use `commit confirmed`.
Illustrative and incomplete: a real RE filter also needs NTP, DNS, SNMP, BFD, and so on, as your design requires.
```
set policy-options prefix-list MGMT 192.0.2.0/24
set firewall family inet filter PROTECT-RE term SSH from source-prefix-list MGMT
set firewall family inet filter PROTECT-RE term SSH from protocol tcp
set firewall family inet filter PROTECT-RE term SSH from destination-port ssh
set firewall family inet filter PROTECT-RE term SSH then accept
set firewall family inet filter PROTECT-RE term OSPF from protocol ospf
set firewall family inet filter PROTECT-RE term OSPF then accept
set firewall family inet filter PROTECT-RE term BGP from protocol tcp
set firewall family inet filter PROTECT-RE term BGP from port bgp
set firewall family inet filter PROTECT-RE term BGP then accept
set firewall family inet filter PROTECT-RE term ICMP from protocol icmp
set firewall family inet filter PROTECT-RE term ICMP then policer ICMP-1M
set firewall family inet filter PROTECT-RE term ICMP then accept
set firewall family inet filter PROTECT-RE term DENY then count DENIED
set firewall family inet filter PROTECT-RE term DENY then discard
set interfaces lo0 unit 0 family inet filter input PROTECT-RE
```
- Applying a filter: `set interfaces <if> unit <n> family inet filter input <name>` (or `output <name>`)
- Verify: `show firewall` (counters), `show firewall filter PROTECT-RE`, `show firewall log` (with the `log` action), `clear firewall all`

### Policers
```
set firewall policer ICMP-1M if-exceeding bandwidth-limit 1m burst-size-limit 15k
set firewall policer ICMP-1M then discard
```
- Referenced from a filter term (`then policer ICMP-1M`) or directly on an interface.

### Unicast RPF (anti-spoofing)
- Checks the **source** address of incoming packets against the routing table.
- **Strict mode (default):** the best route back to the source must use **the interface the packet arrived on**.
- **Loose mode:** the source just needs **some** route in the table.
- `fail-filter <name>` sends failing packets to a filter instead of dropping them.
```
set interfaces ge-0/0/1 unit 0 family inet rpf-check
set interfaces ge-0/0/1 unit 0 family inet rpf-check mode loose
```
- Strict mode can drop legitimate traffic on asymmetric paths. Use loose mode or `feasible-paths` there.

---

## 8. Coming from Cisco IOS-XE

Behavioral differences that trip up experienced Cisco engineers. Defaults can change with platform and release, so verify on your gear.

| Topic | Cisco IOS-XE | Junos | The trap |
|---|---|---|---|
| Applying config | Changes take effect as you type (running-config) | Edit a **candidate**, then **`commit`**. `commit confirmed` gives an automatic undo. | Typing a change does nothing until you commit. |
| Route ranking | **Administrative distance** | **Preference** (lower wins in both) | Same idea, different numbers |
| Static route | AD **1** | Preference **5** | |
| eBGP / iBGP | **20 / 200** | **170 / 170** | In Junos, an OSPF external route (150) beats eBGP (170). In IOS, eBGP (20) beats OSPF (110). |
| OSPF | **110** for all OSPF routes | **10** internal / **150** external | |
| ECMP | `maximum-paths`: default **4** for most IGPs, **1** for BGP. IGP ECMP is installed automatically. | RIB keeps all paths, but the FIB gets **one next hop per prefix** until you export `load-balance per-packet` to the forwarding table. BGP also needs `multipath`. *(platform/release dependent)* | "Why is only one link busy?" |
| Packet filter | ACL with **implicit deny** | Firewall filter with **implicit discard**. A term with only `count`/`log` **implicitly accepts**. | A counting term silently accepts everything after it |
| Routing policy | **Route-maps**. End-of-map behavior depends on the application: no match = not redistributed, but PBR falls back to normal routing. | **Policy statements → terms → policy chains**. No match falls through to the **protocol's default policy**, which may *accept* (BGP import, BGP export of BGP routes). | Don't assume an implicit deny. End policies with an explicit `then reject` when you mean it. |
| Advertising into OSPF | `redistribute` (+ route-map) | **Export policy** on `protocols ospf` | No `redistribute` command |
| Enabling OSPF on links | `network` statements or interface `ip ospf` | List interfaces under `protocols ospf area` | |
| VRF-lite | `vrf definition` | Usually a **`virtual-router`** routing instance (`vrf` is for L3VPN) | Table names: `NAME.inet.0` |
| Control-plane protection | **CoPP** (MQC policy on `control-plane`) | Usually an **input firewall filter on lo0**, often with policers. Junos Evolved adds a separate management-interface filter. | Forget OSPF/BGP terms and you'll drop your adjacencies. |
| Router ID (no explicit ID) | Highest loopback, then highest interface IP | First loopback (or primary), then lowest qualifying interface IP | Opposite tiebreak. Set it explicitly on both. |
| Interface address | On the interface | On a **logical unit** (`unit 0 family inet`) | Even simple routed ports need `unit 0` |
| Show running config | `show running-config` | `show configuration`, or `show` in config mode. `\| display set` gives flat commands. | |

---

## 9. Prediction exercises

Predict the outcome before you read the answer. Each one targets a Junos behavior that differs from IOS or is easy to get wrong.

### 9.1 Policy evaluation: a modifying-only term
```
set policy-options policy-statement STATIC-TO-OSPF term T1 from protocol static
set policy-options policy-statement STATIC-TO-OSPF term T1 from route-filter 10.0.0.0/8 orlonger
set policy-options policy-statement STATIC-TO-OSPF term T1 then metric 50
set protocols ospf export STATIC-TO-OSPF
```
Static route 10.1.0.0/16 is active. **Is it advertised into OSPF?**

<details><summary>Expected result</summary>

**No.** T1 matches but only sets a metric (non-terminating), so evaluation continues. No further terms or policies exist, so OSPF's **default export policy (reject)** applies. Fix: add `then accept` to T1.
References: [Summary of Routing Policy Actions](https://www.juniper.net/documentation/us/en/software/junos/routing-policy/topics/concept/policy-default-actions-default-policies.html), [Default Routing Policies](https://www.juniper.net/documentation/en_US/junos/topics/concept/policy-routing-policies-actions-defaults.html)
</details>

### 9.2 Route preference vs longest-prefix match
The router has a static route **10.0.0.0/8** (preference 5) and an OSPF route **10.1.1.0/24** (preference 10). **Which route forwards a packet to 10.1.1.5?**

<details><summary>Expected result</summary>

**The OSPF /24.** Forwarding always uses the **longest matching prefix**. Preference only picks between routes to the **same** prefix. If both routes were 10.1.1.0/24, the static route (5) would win.
Reference: [Understanding Route Preference Values](https://www.juniper.net/documentation/en_US/junos/topics/reference/general/routing-protocols-default-route-preference-values.html)
</details>

### 9.3 Candidate configuration and rollback
You change the hostname (uncommitted), then run `rollback 1` and walk away **without committing**. **What is the active hostname? What happened to your hostname change?**

<details><summary>Expected result</summary>

The **active config is unchanged**. `rollback n` only loads into the **candidate**. Your uncommitted hostname edit was **overwritten** in the candidate by the rollback 1 contents. Nothing changes on the box until `commit`. If you then commit, the old active config becomes the new rollback 1.
Reference: [Commit the Configuration](https://www.juniper.net/documentation/en_US/junos/topics/topic-map/junos-configuration-commit.html)
</details>

### 9.4 Firewall filter: action modifiers and implicit accept
```
set firewall family inet filter F term COUNT-ALL then count all-pkts
set firewall family inet filter F term BLOCK-TELNET from protocol tcp
set firewall family inet filter F term BLOCK-TELNET from destination-port telnet
set firewall family inet filter F term BLOCK-TELNET then discard
set interfaces ge-0/0/1 unit 0 family inet filter input F
```
**Is inbound Telnet on ge-0/0/1 blocked?**

<details><summary>Expected result</summary>

**No.** COUNT-ALL has no `from` (matches everything) and only a non-terminating action (`count`), which implies **accept**. Evaluation stops there, so BLOCK-TELNET is never reached. Fix: add `then next term` to COUNT-ALL, or reorder the terms.
Reference: [Stateless Firewall Filter Components](https://www.juniper.net/documentation/us/en/software/junos/routing-policy/topics/concept/firewall-filter-components.html)
</details>

### 9.5 Router ID selection
No `router-id` is configured. Addresses: `lo0.0` 192.168.255.9/32, `ge-0/0/0.0` 10.0.0.1/24, `ge-0/0/1.0` 172.16.0.1/30. **What router ID do OSPF and BGP use?**

<details><summary>Expected result</summary>

**192.168.255.9.** The instance's first loopback address is preferred over interface addresses. IOS would also pick the loopback here, but for a different reason (highest loopback). Best practice on both: configure it explicitly.
Reference: [router-id](https://www.juniper.net/documentation/us/en/software/junos/cli-reference/topics/ref/statement/router-id-edit-routing-options.html)
</details>

### 9.6 Authentication fallback
`set system authentication-order [ radius password ]`. RADIUS is reachable and **rejects** user `alice`, who also has a correct local password. **Can she log in?**

<details><summary>Expected result</summary>

**Yes.** `password` is in the order, so a reject falls through to local authentication. With `[ radius ]` alone, the reject would end the attempt. If RADIUS had **not responded**, local would be tried either way.
Reference: [Authentication Order for RADIUS, TACACS+, and Local Password](https://www.juniper.net/documentation/us/en/software/junos/user-access/topics/topic-map/junos-os-authentication-order.html)
</details>

---

## 10. Numbers to memorize

| Fact | Value |
|---|---|
| Exam | JN0-106 · 65 Qs · 90 min |
| Stored configs | 50 (rollback 0–49) |
| `commit confirmed` default | **10 min** (range 1–65,535) |
| Preferences | Direct 0 · Static 5 · OSPF int 10 · RIP 100 · Agg/Gen 130 · OSPF ext 150 · BGP 170 |
| Predefined classes | super-user · operator · read-only · unauthorized |
| Interface name | type-**FPC/PIC/port**.unit |
| Implicit end of a firewall filter | **discard** |
| End of a policy chain | **protocol default policy** |
| OSPF/RIP default export | reject |
| BGP default export | active BGP routes |
| uRPF default | strict |
| `reject` vs `discard` | ICMP sent vs silent |
| IPv4 / IPv6 / MAC length | 32 / 128 / 48 bits |
| VLAN IDs | 1–4094 (12-bit field) |
| 802.1Q tag | 4 bytes |
| Ports | SSH 22 · BGP 179 · NTP 123 · SNMP 161/162 · NETCONF 830 · syslog 514 |
| IP protocols | ICMP 1 · TCP 6 · UDP 17 · OSPF 89 |

---

## 11. Sources

Exam details
- [Juniper: Junos, Associate (JNCIA-Junos) certification page](https://www.juniper.net/us/en/training/certification/tracks/junos/jncia-junos.html): JN0-106, 65 questions, 90 min, Junos OS 21.2, no prerequisite
- [Juniper: Enterprise Routing & Switching track](https://www.juniper.net/us/en/training/certification/certification-tracks/ent-routing-switching-track/): JNCIA-Junos's place in the R&S (Enterprise & SP) and Data Center tracks
- [Juniper Certification News](https://www.juniper.net/us/en/training/news.html): JN0-105 EOL April 5, 2026; new exam April 6, 2026
- [JN0-106 exam guide (open-exam-prep, third party)](https://open-exam-prep.com/blog/jncia-junos-exam-guide-2026): cost

Juniper TechLibrary
- [Junos OS Architecture Overview](https://www.juniper.net/documentation/en_US/junos/topics/concept/junos-software-architecture.html)
- [Junos OS Infrastructure and Processes](https://www.juniper.net/documentation/us/en/software/junos/junos-getting-started/topics/concept/qfx-series-software-infrastructure.html)
- [Overview of the configure Command](https://www.juniper.net/documentation/us/en/software/junos/cli/topics/topic-map/configure-command.html)
- [| (pipe) reference](https://www.juniper.net/documentation/us/en/software/junos/cli/topics/ref/command/pipe.html) · [Filtering Operational Command Output](https://www.juniper.net/documentation/en_US/junos/topics/topic-map/filtering-operational-command.html)
- [Commit the Configuration](https://www.juniper.net/documentation/en_US/junos/topics/topic-map/junos-configuration-commit.html)
- [Rescue Configuration](https://www.juniper.net/documentation/us/en/software/junos/cli/topics/topic-map/junos-rescue-configuration.html)
- [Loading Configuration Files](https://www.juniper.net/documentation/en_US/junos/topics/task/configuration/junos-software-configuration-file-loading.html)
- [Interface Naming](https://www.juniper.net/documentation/en_US/junos/topics/reference/general/junos-naming-convention-physical-interface-part-of-an-interface-name.html)
- [Login Classes Overview](https://www.juniper.net/documentation/en_US/junos/topics/topic-map/junos-os-login-class.html)
- [Recover a Root Password](https://www.juniper.net/documentation/en_US/junos/topics/topic-map/recovering-root-password.html)
- [request system software add](https://www.juniper.net/documentation/us/en/software/junos/junos-install-upgrade/topics/ref/command/request-system-software-add.html)
- [monitor traffic](https://www.juniper.net/documentation/us/en/software/junos/bgp/topics/ref/command/monitor-traffic.html) · [monitor interface](https://www.juniper.net/documentation/us/en/software/junos/cli-reference/topics/ref/command/monitor-interface.html)
- [NTP (system) statement](https://www.juniper.net/documentation/us/en/software/junos/cli-reference/topics/ref/statement/ntp-edit-system.html)
- [Route Preference Values](https://www.juniper.net/documentation/en_US/junos/topics/reference/general/routing-protocols-default-route-preference-values.html)
- [Junos Routing Tables](https://www.juniper.net/documentation/us/en/software/junos/static-routing/topics/topic-map/config_junos_routing_table.html)
- [Static Route Preferences and Qualified Next Hops](https://www.juniper.net/documentation/us/en/software/junos/static-routing/topics/topic-map/static-route-prefer-qualified-next-hop.html)
- [Routing Instances Overview](https://www.juniper.net/documentation/en_US/junos/topics/concept/routing-instances-overview.html)
- [Understanding Routing Policies](https://www.juniper.net/documentation/us/en/software/junos/routing-policy/topics/concept/policy-routing-policies-overview.html) · [Default Routing Policies](https://www.juniper.net/documentation/en_US/junos/topics/concept/policy-routing-policies-actions-defaults.html) · [Policy Actions](https://www.juniper.net/documentation/us/en/software/junos/routing-policy/topics/concept/policy-default-actions-default-policies.html)
- [Route Filters](https://www.juniper.net/documentation/us/en/software/junos/routing-policy/topics/concept/policy-configuring-route-lists-for-use-in-routing-policy-match-conditions.html)
- [How Firewall Filters Evaluate Packets](https://www.juniper.net/documentation/us/en/software/junos/routing-policy/topics/concept/firewall-filter-stateless-evaluate-packets.html) · [Firewall Filter Components](https://www.juniper.net/documentation/us/en/software/junos/routing-policy/topics/concept/firewall-filter-components.html)
- [Example: lo0 filter blocking Telnet/SSH](https://www.juniper.net/documentation/us/en/software/junos/routing-policy/topics/example/firewall-filter-stateless-example-trusted-source-block-telnet-and-ssh-access.html)
- [Unicast RPF (routers)](https://www.juniper.net/documentation/en_US/junos/topics/task/configuration/interfaces-configuring-unicast-rpf.html)

Added during the 2026-11-28 technical review
- [router-id statement](https://www.juniper.net/documentation/us/en/software/junos/cli-reference/topics/ref/statement/router-id-edit-routing-options.html): router ID selection order
- [Load Balancing for a BGP Session](https://www.juniper.net/documentation/us/en/software/junos/bgp/topics/topic-map/load-balancing-bgp-session.html): per-prefix default, "per-packet" misnomer
- [Authentication Order (Junos OS Evolved; same behavior as Junos OS)](https://www.juniper.net/documentation/us/en/software/junos/user-access-evo/user-access/topics/topic-map/junos-os-authentication-order.html)
- [Stateless Firewall Filter Overview](https://www.juniper.net/documentation/us/en/software/junos/routing-policy/topics/concept/firewall-filter-overview.html): lo0 vs management filtering on Junos OS Evolved
- [Routing Instances in Layer 3 VPNs: platform-specific behavior](https://www.juniper.net/documentation/us/en/software/junos/vpn-l3/topics/topic-map/l3-vpns-routing-instances.html): EX per-VRF lo0 filtering
- [instance-type (EX9200)](https://juniper.net/documentation/us/en/software/junos/ex9200-vpn-l2/mpls/topics/ref/statement/instance-type-edit-routing-instances-vp.html): `vrf` support on EX9200
- [request system zeroize](https://origin-www.juniper.net/documentation/us/en/software/junos/cli-reference/topics/ref/command/request-system-zeroize.html) · [Configure Junos OS on the EX4400 (factory-default vs zeroize)](https://www.juniper.net/documentation/us/en/hardware/ex4400/topics/topic-map/ex4400-configure-junos-os.html)
- [Commit a private copy (Junos XML protocol)](https://www.juniper.net/documentation/us/en/software/junos/junos-xml-protocol/topics/task/junos-xml-protocol-configuration-committing-private-copy.html)
- [RFC 2328 OSPFv2](https://www.rfc-editor.org/rfc/rfc2328) (§10.1 neighbor states) · [RFC 3021 /31 links](https://www.rfc-editor.org/rfc/rfc3021) · [RFC 5737](https://www.rfc-editor.org/rfc/rfc5737) / [RFC 3849](https://www.rfc-editor.org/rfc/rfc3849) documentation prefixes
- Cisco comparison: [IOS-XE 17 IP Routing (administrative distance)](https://www.cisco.com/c/en/us/td/docs/routers/ios/config/17-x/ip-routing/b-ip-routing/m_iri-ip-prot-indep-0.html) · [Understand Administrative Distance](https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/15986-admin-distance.html) · [Equal-cost paths / maximum-paths (Catalyst 9500, IOS-XE)](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9500/software/release/16-9/configuration_guide/rtng/b_169_rtng_9500_cg/protocol_independent_features.html) · [Route maps with redistribution](https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/49111-route-map-bestp.html) · [IOS-XE 17 Control Plane Policing](https://www.cisco.com/c/en/us/td/docs/routers/ios/config/17-x/qos/b-quality-of-service/m_qos-plcshp-ctrl-pln-plc-0.html)

Standards: [RFC 826 ARP](https://www.rfc-editor.org/rfc/rfc826) · [RFC 9293 TCP](https://www.rfc-editor.org/rfc/rfc9293) · [RFC 8200 IPv6](https://www.rfc-editor.org/rfc/rfc8200) · [RFC 4632 CIDR](https://www.rfc-editor.org/rfc/rfc4632)
