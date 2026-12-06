<p align="center">
  <img src="docs/images/logo.png" width="112" alt="Configuration Inspector logo: a document with a network tree and a magnifying glass on a dark navy tile">
</p>

<h1 align="center">Configuration Inspector</h1>

<p align="center"><b>Explore saved network configurations, follow object relationships and compare snapshots, all locally on your computer.</b></p>

<p align="center">
  <a href="https://github.com/TechSavageWorks/Configuration-Inspector/releases/latest"><img src="https://img.shields.io/github/v/release/TechSavageWorks/Configuration-Inspector?label=latest&color=1765c5" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/Windows-x64-0b1f43" alt="Windows x64">
  <img src="https://img.shields.io/badge/runtime-WebView2-0b1f43" alt="Microsoft Edge WebView2 runtime">
  <img src="https://img.shields.io/badge/analysis-local-ff8b17" alt="Local analysis">
  <img src="https://img.shields.io/badge/code-signed-08b9f2" alt="Code-signed">
</p>

<p align="center">
  <a href="#download">Download</a> · <a href="#getting-started">Get started</a> · <a href="#features">Features</a> · <a href="#screenshots">Screenshots</a> · <a href="#updates-and-settings">Updates</a> · <a href="#development">Development</a>
</p>

<p align="center">
  <img src="docs/images/hero.png" width="900" alt="Configuration Inspector main window">
</p>

## Features

Configuration Inspector is for network engineers who need to understand, review and compare saved switch, router and firewall configurations without touching the devices.

<table>
  <tr>
    <td width="33%" valign="top"><h3>🔎 Find settings</h3>Browse recognized sections, follow related objects and search everything, with the original source one click away.</td>
    <td width="33%" valign="top"><h3>🔌 Interfaces</h3>Physical port layouts, VLANs, interface groups and device information where the export has the detail.</td>
    <td width="33%" valign="top"><h3>🗺️ Site map</h3>Open several configurations and monitoring exports to see a whole site, its links and their mismatches.</td>
  </tr>
  <tr>
    <td valign="top"><h3>⚖️ Compare</h3>Compare snapshots object by object or line by line, then copy a plain-language change summary.</td>
    <td valign="top"><h3>📋 Review and report</h3>Configuration review findings, exports with redaction and a printable client report.</td>
    <td valign="top"><h3>🔒 Local and safe</h3>Configurations are analyzed on your computer, sensitive values are masked, and updates are signed and verified.</td>
  </tr>
</table>

### Explore a configuration

- **Find useful settings:** browse recognized configuration sections and follow related objects without losing access to original source.
- **Understand interfaces and topology:** inspect physical layouts, VLANs, interface groups and device information where the export provides enough detail.
- **Global search:** search every original field, parsed object, section and source line of the active configuration, and supplementary data too.

### See a whole site

- **Site overview:** open several configurations and compare their NTP, DNS, syslog, SNMP, local users and spanning-tree settings, VLAN names, shared subnets and duplicate IP addresses on one page, and check both ends of each link for mismatched native VLANs, trunk VLANs and link aggregation.
- **Add live network data:** open Auvik site or device reports (.xlsx or .csv) and show command output (routes, interface status, LLDP / CDP neighbors, MAC and ARP tables). The app draws a **site map** of firewalls and switches with the ports that connect them (device icons, link types, VLANs on each end of a link, attached-device counts, map views, export), and adds link state, neighbors and the devices seen on each port to the matching configuration.

### Compare and report

- **Compare snapshots:** inspect matched objects and their properties side by side, or compare configuration text/files with aligned lines and synchronized scrolling. Copy a plain-language **change summary** for a ticket or change record.
- **Review findings and export:** inspect configuration review results, including unused objects, undefined or unused VLANs, access ports in VLAN 1 and trunks that carry every VLAN, and create reports for further analysis.
- **Client report:** a printable report that summarizes every open configuration: devices, port usage, VLANs, IP addresses and findings.

Imported configurations are analyzed **locally**. Optional device-specification downloads request public hardware definitions without sending configuration contents.

## Screenshots

<table>
  <tr>
    <td width="50%" align="center"><b>Site map built from an Auvik site export</b><br><img src="docs/images/site-map.png" alt="Site map with a firewall, core switch and access switches"></td>
    <td width="50%" align="center"><b>Interfaces at a glance with stack member port layouts</b><br><img src="docs/images/interfaces-at-a-glance.png" alt="Interfaces at a glance with stack member port layouts"></td>
  </tr>
  <tr>
    <td align="center"><b>Aligned text comparison with change map</b><br><img src="docs/images/compare-text.png" alt="Aligned text comparison with change map"></td>
    <td align="center"><b>Configuration review findings</b><br><img src="docs/images/config-review.png" alt="Configuration review findings"></td>
  </tr>
</table>

<details>
<summary><b>More screenshots</b></summary>

### Find useful settings

<table>
  <tr><td width="50%"><b>Configuration sections with related records</b><br><img src="docs/images/configuration-sections.png" alt="Configuration sections with related records" width="440"></td><td width="50%"><b>Object details with source and copy actions</b><br><img src="docs/images/object-details.png" alt="Object details with source and copy actions" width="440"></td></tr>
  <tr><td width="50%"><b>Interface table with VLAN membership</b><br><img src="docs/images/interface-table.png" alt="Interface table with VLAN membership" width="440"></td><td width="50%"><b>Compact interface map</b><br><img src="docs/images/network-map.png" alt="Compact interface map" width="440"></td></tr>
</table>

**Search results across fields, objects and source**

<img src="docs/images/global-search.png" alt="Search results across fields, objects and source" width="900">

### Site and live data

<table>
  <tr><td width="50%"><b>Live link state and neighbors on the interface table</b><br><img src="docs/images/live-interfaces.png" alt="Interface table with live link state and connected devices" width="440"></td><td width="50%"><b>Plain-language change summary</b><br><img src="docs/images/change-summary.png" alt="Plain-language change summary" width="440"></td></tr>
</table>

**Common settings, VLANs and addressing across every open configuration**

<img src="docs/images/site-overview.png" alt="Site overview comparing settings across three switches" width="900">

### Compare, review and export

<table>
  <tr><td width="50%"><b>Side-by-side configuration object comparison</b><br><img src="docs/images/compare-configurations.png" alt="Side-by-side configuration object comparison" width="440"></td><td width="50%"><b>Convert and export with redaction</b><br><img src="docs/images/convert-and-export.png" alt="Convert and export with redaction" width="440"></td></tr>
  <tr><td width="50%"><b>Printable client report</b><br><img src="docs/images/client-report.png" alt="Printable client report" width="440"></td><td width="50%"></td></tr>
</table>

</details>

## Download

<p>
  <a href="https://github.com/TechSavageWorks/Configuration-Inspector/releases/latest"><b>⬇️ Get the latest release</b></a> · <a href="https://github.com/TechSavageWorks/Configuration-Inspector/releases">All releases</a>
</p>

| File | What it is |
| --- | --- |
| `Config_Inspector_Portable.zip` | Portable package for Windows x64: `Config_Inspector.exe` with launch instructions and third-party notices. Extract it and run the program. |
| `Config_Inspector.exe` | The signed program on its own. |
| `Config_Inspector.html` | Browser-based edition. It uses browser-managed storage and links to downloads; installation and restart are desktop-only. |
| `Config_Inspector_Icon.svg` | The application icon. |
| `Config_Inspector_Portable.zip.sha256` | Hash of the portable ZIP. |
| `SHA256SUMS` | Hashes of the release files. |

Microsoft Edge WebView2 Evergreen Runtime must already be installed. The ZIP added to 5.18.0 contains that release's exact existing executable; its original downloads and checksum file are unchanged.

## Requirements

| Requirement | Details |
| --- | --- |
| Desktop | Windows x64 with Microsoft Edge WebView2 Evergreen Runtime |
| Installation | One portable executable; use a writable local application folder for updates |
| Inputs | Saved configurations in supported formats; recognition varies by vendor, syntax and export |
| Online access | Required for update checks and optional public hardware definitions, not local configuration analysis |

> **Treat exports as evidence, not live telemetry.** Unsupported syntax remains available in original source and is not interpreted as effective configuration. Missing hardware details or runtime state must not be assumed. Review findings against the device and its vendor documentation before making changes.

Arista EOS and Huawei VRP configuration text is recognized under its own vendor name; Huawei VRP coverage is narrower than the Cisco-style CLI adapters. For feature coverage and limitations, see [network features](webview/NETWORK_FEATURES.txt), [security features](webview/SECURITY_FEATURES.txt), [hardware layouts](webview/HARDWARE_LAYOUTS.txt) and [device specifications](webview/DEVICE_SPECIFICATIONS.txt).

## Getting started

1. Open [the latest release](https://github.com/TechSavageWorks/Configuration-Inspector/releases/latest) and download **`Config_Inspector_Portable.zip`** for Windows x64.
2. Extract all files into a writable local folder and launch **`Config_Inspector.exe`** from there (not inside the ZIP viewer). **Microsoft Edge WebView2 Evergreen Runtime** must already be installed; no companion application files are needed.
3. Open or drag in a saved network configuration. Use the sidebar to explore the recognized sections, interfaces and linked objects.
4. Inspect the original source when a field needs context. Load another configuration when you want to compare snapshots, then export the results you need to keep.

Prefer a browser-based edition? The same release includes **`Config_Inspector.html`**.

## How to use

- **Overview:** opens with a **Device summary** (hostname, vendor, model, firmware, addresses, services and counts), the top review findings, interfaces at a glance and a policy summary.
- **Sidebar:** **Workspace** (overview, device information, review, site overview and comparison), the configuration areas found in the export, and **Source & export**.
- **View source:** on any section page, shows the original configuration lines for that section.
- **Search:** the top search box, **/** or **Ctrl/Cmd+K** searches the active configuration.
- **Site:** **Add files** to open more configurations or monitoring data, then **Site overview** and **Site map**.
- **Compare:** **Compare configs** in the sidebar, then **Config objects**, **Config text / files** or **Migration validation**.
- **Report:** **Convert & export → Client report**, then **Print or save as PDF**.
- **Recent files:** reopen a recent configuration from the start screen.

| Keys | What they do |
| --- | --- |
| / or Ctrl/Cmd+K | Search the active configuration |
| F7 / Shift+F7 | Next / previous difference in a text comparison |
| Arrows, Page Up/Down, Home/End | Move through the focused change map |
| Esc | Leave the full-screen site map |

<details>
<summary><b>Pages, sidebar and interface map</b></summary>

The **Overview** opens with a **Device summary**: hostname, vendor and OS, model or stack, firmware, serial number, management address, default gateway, DNS, NTP, syslog, time zone and domain, with port usage, VLAN, route or rule and finding counts. The top review findings, interfaces at a glance and policy summary follow. Original export fields and file details sit in collapsed sections on **Device information**. On any section page, **View source** on the file line shows the original configuration lines for that section. Long port lists are shortened to ranges such as `Gi1/0/1-20`, and the full list appears on hover.

Interfaces at a glance shows all interfaces by default, including unused ports and logical interfaces. Use **Hide unused** within a group to condense it, and **Show unused** to restore the full view. Loading a configuration starts with all interfaces visible.

Reopen a recent configuration from **Recent files** on the start screen (desktop app, Microsoft Edge and Google Chrome). In **Convert & export**, **Client report** creates one printable HTML document for every open configuration; open it and choose **Print or save as PDF**. The sidebar groups pages into **Workspace** (overview, device information, review, site overview and comparison), the configuration areas found in the export, and **Source & export**. Click a section heading to collapse it; the choice is remembered, and the section holding the current page always stays open. Hover over an item for a short description.

In the **Interface map**, every group (port types, VLAN interfaces, zones, connected devices) and every interface with subinterfaces starts collapsed, so the map opens as a short overview. Click a group heading to expand or collapse it, or use **Expand all** and **Collapse all**, in both the detailed and compact maps. Searching or filtering by zone opens the groups that contain matches.

Headers stay at the top while you scroll: page tabs, each panel's title with its search, filter and sort controls, and table column headings.

Use the sidebar to move between recognized configuration views, follow object links for context, and compare snapshots before exporting your findings. Consult original source for unsupported or ambiguous settings; this app does not apply changes to devices.

</details>

<details>
<summary><b>Global configuration search</b></summary>

Use the top search box, **/** or **Ctrl/Cmd+K** to search the active configuration
across original fields, parsed objects, native sections, displayed source text
and configuration-derived findings. Results identify their source and context;
**Open object**, **Original field**, **Raw text** and other destination buttons
reveal the corresponding location. **Back to search results** restores the query,
options, selected result and scroll position. **Return to previous view** restores
the previous workspace, including comparison inputs and filters.

Expand **Search options** for All/Any terms, Match case, Whole word and section,
source or context filters. Examples: `uplink "branch office"`, `dns -disabled`,
and `"10.0.0.1" -"backup route"`. Exclusions always reject a matching location;
All/Any combines positive terms within one field, object, finding or source line,
not unrelated locations. Whole word uses Unicode letter/number/underscore
boundaries; punctuation is literal. Regex is intentionally not enabled.

Every non-overlapping occurrence is retained, including repeated matches in one
location. Use the result's Previous/Next controls to inspect each occurrence;
40 matching locations render per page, with no silent result cap. Counts include
**separately labeled representations**, not deduplicated underlying source
statements: an object, original field and source line may represent the same
setting. Source line numbers refer to the safe displayed configuration text;
normalization or missing snapshot source is explained in coverage notes. Raw
source covers all contexts and is labeled accordingly, rather than assigned to
a context without proven source mapping. Unknown
content is searchable where it is retained by the importer and permitted by the
existing masking rules. The app does not infer omitted device state.

Search is local and read-only. Hidden sensitive values are redacted before
indexing, matching and counting; revealing them still requires the existing
visibility control. Indexes/results are invalidated on replacement or masking
changes. Large searches yield to the UI and superseded work is canceled.

</details>

<details>
<summary><b>Site overview</b></summary>

Open two or more configurations from the same site (**Add files**) and choose **Site overview** in the sidebar. A row of tabs at the top (**Settings**, **VLANs**, **Duplicate addresses**, **Shared subnets**, **Device mentions**, **Link checks**, each with its count) shows one section at a time; the page scrolls as one and the tabs and column headings stay at the top. It compares only what the exports contain:

- **Settings consistency:** NTP and DNS servers, DNS domain, syslog and SNMP destinations, SNMP location, local user accounts, time zone and spanning-tree mode. Values that differ from the most common one are highlighted; "Not in export" means the setting is absent from that file.
- **VLANs across devices:** where each VLAN exists, its name and port count on each device, and VLANs whose names differ.
- **Duplicate IP addresses** configured on more than one device, and **shared subnets** that interfaces on different devices belong to.
- **Descriptions naming another device**, such as `Uplink to CORE-SW1`. Running configurations do not include live CDP/LLDP neighbor tables, so the page does not claim physical links. Add neighbor data (below) to see the real links on the **Site map**.
- **Link checks:** both ends of every link between two open configurations are compared, and each finding names the device and port at each end:
  - **Native VLAN differs:** the two ends send untagged traffic in different VLANs.
  - **Trunk VLANs differ:** a VLAN is tagged on one end only, so it does not pass the link (an end that allows every VLAN is not compared).
  - **Trunk on one end only**, **link aggregation on one end only**, and aggregations with a different number of member ports on each side.
  - **Spanning-tree root:** no switch sets a bridge priority, several share the lowest one, or the switch that wins has fewer links than another.
  - Links come from imported neighbor data when there is any, otherwise from port descriptions that name the other device.

</details>

<details>
<summary><b>Supplementary data and the site map</b></summary>

Configurations say how a device is set up; monitoring exports and command output say what was actually connected and up. Open them with **Add files**, drag them in, or paste command output into **Paste**: Neighbours a monitoring tool reports on VLAN interfaces, loopbacks or tunnels are routing neighbours, not cables, so they are not drawn as links, and a switch port reported against both a firewall's data port and its HA heartbeat port is drawn to the data port.

- **Auvik site export** (.xlsx): every device with its type, model, addresses, serial and software, every interface with its link state and neighbor, routes, end-of-support dates and known vulnerabilities.
- **Auvik device report** (.xlsx): one device's interfaces, neighbors, MAC table (FDB), ARP table, routes, networks and CPU / memory. Individual Auvik tables saved as **.csv** work too, as does any CSV with local port, neighbor and neighbor port columns.
- **Show command output** (.txt, .log or pasted): `show ip route` (IOS, IOS-XE, NX-OS, AOS-CX, FortiGate `get router info routing-table`, Linux `ip route`), `show interfaces status`, `show ip interface brief`, `show interfaces description`, `show interfaces`, `show lldp neighbors` (brief and detail, including Arista, AOS-CX and AOS-S formats), `show cdp neighbors` (brief and detail), `show mac address-table` and `show ip arp`. Several commands can be in one file; the hostname in the prompt (`SW1#`) tells the app which device they belong to.

Data is matched to an open configuration by hostname, or by an interface address. Output without a hostname applies to the configuration that is open; you can change the match under **Applies to** on the **Supplementary data** page.

- **Site map** (sidebar, once any file contains links): firewalls at the top, then switches by how far they are from the edge, each with an icon for its kind (firewall, router, switch, access point, printer, camera, phone, server and more). Every link is a right-angled line that ends in a tag on each device showing the port (or ports) it uses there, so the ports never sit on top of the lines; cables between two devices are separate links, each with its own ports, unless an open configuration puts them in the same LAG; a LAG is one thicker link that lists its member ports. Lines are styled by how the link was found, as listed in the legend: **cabled** (reported by LLDP / CDP or a monitoring export, solid), **wireless** (a Wi-Fi port or radio on one end, dotted), **inferred from configurations** (port descriptions, aggregates and default gateways, dashed), **WAN circuits** (dark) and links **added by hand**. Point at a link for a card with every cable between the two devices, with the port, VLANs (native and tagged, from the open configuration or the export), link state and speed at each end; click it for the full connection details. Neighbors that monitoring tools report on a VLAN interface, or on an interface that is down beside the real one, are not drawn as extra cables. Access points and other endpoints are grouped on the switch they connect to as count badges by kind (for example 3 access points, 2 cameras, 1 printer); tick **Show access points** to draw them. Choose **Hybrid view** (every link), **Physical view** (only what the imported data reports) or **Configuration view** (only what the configurations imply), and click any device kind or link kind in the legend to hide or show it. The map fills the window, and the full screen button gives it the whole window (**Esc** to leave). Click a device for its details in a side panel with **Overview** (status, type, model, addresses, MAC addresses, networks, serial number, software, firmware, description, attached devices and connections), **VLANs** and **Ports** (each port's link state, VLANs, description and far end) tabs; double-click a device marked **Config** to open its configuration, and use **Find a device** on large sites. Scroll the mouse wheel over the map to zoom around the pointer, use the **−**, **+**, **Fit** and **100%** buttons, drag the map to move it, and use the download button to export the map as an SVG or PNG picture.
- **Live data on configuration pages:** the **Overview** device summary shows links up, neighbors and CPU / memory; ports at a glance get a green dot for links that are up and an outline for links that are down; the **Interfaces** table adds **Link**, **Connected to**, **Speed**, **Devices seen** and **Errors** columns; and the interface details show everything collected for that port, including MAC addresses with the IP addresses found in any imported ARP table.
- **In the matching sections:** **Routing** adds **Routing table (live)** and **ARP table (live)** tabs, **Switching** adds **Neighbors (live)** and **MAC address table (live)**, and **System & management** adds **Monitoring data (live)**. The **Interface map** shows a live link dot and the neighbor on each interface, plus a **Connected devices (live)** group; map search also finds neighbor names.
- **Linked names and addresses:** device names and addresses in tables, side panels and details (Site overview, duplicate addresses, supplementary data and more) open that device's configuration (at the named interface) when it is open, or its imported details otherwise.
- **Neighbor details:** click a neighbor anywhere it is listed to see its hostname, type, model or platform, IP and MAC addresses, capabilities, serial number and software, and each link to the open configuration with both ports, link state and the remote port's MAC address.
- **Supplementary data** page: a row of tabs at the top. **Files** lists imported files, what was recognized in each and which configuration each applies to (**Applies to**). The other tabs each show one table for the open configuration: **Neighbors**, **Interface state**, **Routing table**, **ARP table** and **Networks**. Site exports add **Network devices**, **Past last support date** and **Known vulnerabilities**. Each table has a filter and shows 100 rows at a time with **Show more**, and the page scrolls as one, with no scroll areas inside it; the tab row stays at the top while you scroll.

Values in these tables (MAC and IP addresses, ports, device names) can be copied by clicking them, and **Copy table** copies the rows shown with their column names for a spreadsheet or ticket.


Supplementary data describes the network when it was collected. It is never merged into a configuration or an export, is kept in memory only, and is cleared with **Clear workspace**. Older `.xls` workbooks are not supported; save them as .xlsx or CSV.

</details>

<details>
<summary><b>Compare configurations</b></summary>

Open **Compare configs** in the sidebar and select a mode. **Migration validation** is for device replacements and vendor changes: put the original configuration on the left and the new one on the right, and it lists everything that is different, missing or only on the new device. The two everyday modes are:

- **Config objects:** choose the left/current and right/comparison configurations
  using files or pasted settings. Review paired objects and original fields;
  filter by added, removed, changed or unchanged state, category and search.
  Matching uses supported vendor, context, type and name. Renames remain
  additions/removals and ambiguous duplicate identities are not guessed. When
  exactly one removed and one added object of the same type and context have
  identical settings apart from the name, both cards show a **Possible rename**
  hint naming the other object; counts and filters are unchanged.
- **Config text / files:** compare loaded configuration source or independent
  UTF-8 files/pasted text. Aligned line numbers, change highlights, synchronized
  scrolling and Previous/Next difference (also F7 / Shift+F7) help review changes.
  Large comparisons render 500 aligned rows per page; navigation crosses pages.
  Bounded alignment may use a clearly labeled approximate fallback.

In **Config objects**, **Change summary** lists every change in plain language (for example `Untagged VLANs: 10 → 30` or `Tagged VLANs: removed 100`), grouped by category, with sensitive values always masked. Copy it or download it as text for a ticket or change record.

Both modes are **read-only**. The double-arrow **Swap sides** button between the
inputs swaps their contents and names; the same control remains between the
compact identity summaries when inputs are hidden. It is keyboard accessible and
works with a single loaded side.
Both modes keep their controls visible while results scroll within the window.
Use **Hide inputs** to reclaim review space without losing either configuration;
the compact summary keeps Current/Comparison identities and filenames visible.
Both sides always support replace, paste and clear. **Use imported** selects any
compatible configuration already open in the workspace, without reopening or
reparsing its file. It is available on both sides in all three views, including
the compact summary when inputs are hidden. Loaded-source masking is preserved;
the picker displays only filenames and configuration identity metadata.
Object results are grouped by
actual categories; expanded original-setting tables scroll independently and
continue into the result list at their boundary.

The text mode's vertical **change map** shows added, removed and changed lines
across the entire aligned comparison, with an outline for the visible area. Click
the map to jump both panes, or focus it and use arrows, Page Up/Down and Home/End.
Press and drag anywhere on the map—track, marker or viewport outline—to scroll
both panes, including across 500-row pages; release or cancel the pointer to stop.
Click/keyboard navigation and ordinary synchronized scrolling remain available.

Config Objects has a **Sections** sidebar and a geometry-based change map. Click a
section to jump within the results; the active section follows scrolling. The
object map reflects real card heights and expanded details, with colors for added,
removed, changed and unchanged objects. Click markers, press and drag anywhere on
the map, or use keyboard navigation. Object sections can be collapsed from their
headings; that choice is retained while switching modes or filters. Collapsed sections show
labeled, per-state counts at the actual heading rather than pretending hidden
cards occupy scroll space. A section bookmark or collapsed map marker expands
the section before navigating. Unchanged objects use neutral markers when the
active filters include them. Both bookmarks and maps describe **this results page
only** and refresh with filters, pagination, resizing or input changes.

The **All original fields** mode also has a change map based on the actual visible
field rows and their added/removed/changed state. Its map is limited to the current
filtered results page and supports click, press-and-drag anywhere and keyboard
navigation. All three modes share the same loader position and centered Swap sides
button. The text mode’s loaded-source secrets control stays in the results toolbar;
it does not shift the loaders or change direct-text acknowledgment rules.

Direct text inputs are limited to 5 MB each and require acknowledgment before
displaying unmasked contents.
Loaded sources follow the sensitive-value setting; masking can hide secret-only
text differences, while object comparison still reports the change. CRLF/LF line
endings compare equivalently; a missing final newline remains visible. These are
comparison tools, not an editor, merge tool or full Notepad++ plugin replacement.

</details>

<details>
<summary><b>Network diagram (preview)</b></summary>

**Preview features.** **App settings > Preview features > Network diagram (preview)** adds a **Network diagram** page to the sidebar. It draws a network page with real faceplates, a site map, port maps, port inventory, wireless and VLAN pages from the open configurations and monitoring exports, using the same engine as NetworkDiagramStudio, in the background. Download the pages as an editable Visio file, SVG or printable HTML, or as a project file to edit in NetworkDiagramStudio. By default it draws the devices you opened configurations for and their access points; **Every other device** adds the rest. It is a preview: pages cannot be edited inside Config Inspector yet. Details are in [docs/network-diagram.md](docs/network-diagram.md).

</details>

## Updates and settings

Open **App settings → App updates**, or use the update notice in the corner of the window. Choose **Download update**, then **Review and restart**. Automatic checks start as soon as the interface is ready and run every six hours while the app is open; nothing downloads or restarts automatically. See [UPDATING.md](docs/UPDATING.md) for installation, rollback, storage and trust details.

| What | Where |
| --- | --- |
| App data (desktop) | `%LOCALAPPDATA%\ConfigInspectorWebView`, or the folder chosen in **App settings** (takes effect on the next launch) |
| Browser edition data | Browser-managed storage |
| Imported configuration files | Stay in their original locations |
| Theme | **Dark** / **Light** button at the top of the window (remembered) |

<details>
<summary><b>Updating the app in detail</b></summary>

Open **App settings → App updates**, or use the update notice in the corner of the window. It shows the installed and new versions side by side and a **What’s new** card with the highlights of the release (**All release notes** expands the rest). Choose **Download update**: a progress bar shows how much has downloaded and the percentage, then turns green while the download is verified. Then choose **Review and restart**, which lists what happens during the restart, and confirm installation after saving your work.

Automatic checks start as soon as the interface is ready and run every six hours while the app is open, pausing for the delay GitHub reports if it limits requests. They can be disabled; **Later** hides that release’s notice for 24 hours without hiding a newer release. **Help → Check for updates** opens the update controls and checks immediately. Nothing downloads or restarts automatically.

Updates come from this repository's stable GitHub Releases. The downloaded executable must match the release's SHA-256 digest, size, product identity, architecture and version. From 5.74.0, `Config_Inspector.exe` is **Authenticode signed** with Azure Artifact Signing (check **Properties → Digital Signatures** in Explorer); the hashes add a check against corrupted or mismatched downloads.

During an update, loaded configurations and the comparison are encrypted using Windows DPAPI for the current account and restored after restart. The temporary workspace handoff is removed after successful restoration; interrupted transactions may retain the encrypted file. A previous executable is kept for recovery.

Close additional copies of the same executable before installing and keep the application folder writable. A failed download leaves the current executable unchanged. Update checks do not send configuration contents or require GitHub credentials.

See [UPDATING.md](docs/UPDATING.md) for installation, rollback, storage and trust details.

</details>

<details>
<summary><b>Storage and privacy</b></summary>

Dropdowns and suggestion lists open a menu in the app's own style. A suggestion list (such as a model or cable type) shows every choice when you click it, even when the box already holds text, and narrows as you type. Text boxes show a **×** button while they hold text, to clear them in one click.

The **Dark** / **Light** button at the top of the window switches between the dark and light themes (the choice is remembered). Open **App settings** from the sidebar or native File menu to choose the desktop data folder and manage stored app data. The default desktop location is **`%LOCALAPPDATA%\ConfigInspectorWebView`**, outside the executable folder; changing the location takes effect on the next launch.

- Imported configuration files remain in their original locations.
- **Recent files** on the start screen remember only each file's name, device name, vendor and location, never its contents. Reopening reads the file again from its folder. Remove entries, use **Clear list**, or delete stored data to forget them.
- Device-specification downloads can be disabled in **Device information**; cached definitions remain available offline.
- **Delete stored data** also removes update caches, backups and update preferences. It does not delete configuration files or exports. Read the [storage guide](webview/APP_STORAGE.txt) before clearing data you may need for recovery.
- Never commit private configuration exports or credentials to this repository.

</details>

## Troubleshooting

- **The app does not open or shows an empty window:** Install the **Microsoft Edge WebView2 Evergreen Runtime**, then extract the ZIP to a local folder and run **`Config_Inspector.exe`** from there, not from inside the ZIP viewer.
- **Windows warns about an unrecognized app:** Releases from 5.74.0 are signed, but SmartScreen can still warn about a new signed release until it has built up reputation. Check the publisher under **Properties → Digital Signatures**, and the download against **`Config_Inspector_Portable.zip.sha256`** or **`SHA256SUMS`** from the same release, before running it.
- **A setting is missing from the structured views:** Unsupported or ambiguous syntax is kept in original source rather than interpreted. Use **global search** with **Raw text**, or open the object's original source.
- **"The application folder is not writable":** Move the executable to a folder your account can write to, then use **App settings → App updates** again.
- **"Close other copies of this app before installing the update":** Close every other window running the same executable, then choose **Review and restart** again.
- **"GitHub has temporarily limited update requests":** Several copies on the same network share GitHub's request allowance. Automatic checks pause for the delay GitHub reports and then resume; **Help → Check for updates** can be retried later.
- **The updated version does not start:** The previous executable is restored automatically if the new one does not finish opening within 90 seconds. For manual recovery, see [Installation and recovery](docs/UPDATING.md#installation-and-recovery).
- **Supplementary data does not appear on a configuration:** The hostname in the export or prompt must match the configuration's hostname (the domain is ignored), or one of its interface addresses must match. Otherwise choose the configuration under **Applies to** on the **Supplementary data** page.
- **Hardware details are missing or out of date:** Specification downloads use exact model matches and can be disabled in **Device information**; cached definitions work offline. Refresh them there, or see [device specifications](webview/DEVICE_SPECIFICATIONS.txt).

## Development

Read [AGENTS.md](AGENTS.md) and the [development handoff](docs/DEVELOPMENT_HANDOFF.md) first; the shared organization standard is in [docs/REPOSITORY_STANDARDS.md](docs/REPOSITORY_STANDARDS.md). Use **Node.js 20 or later** and **Python 3**.

```sh
npm ci
npm run test:core
python3 -m unittest discover -s scripts -p "test_*.py" -v
```

The **Network diagram** tool is turned off for now while it is reworked; its code, tests and documentation are kept in the repository, see [docs/network-diagram.md](docs/network-diagram.md). Release 5.68.0 is the last release with it.

<details>
<summary><b>Build, checks and release safeguards</b></summary>

Source, vendor importers, public example fixtures, tests and the editable [application icon](webview/icon.svg) are included. Use **Node.js 20 or later** and **Python 3**.

Run parser, model and presentation regressions:

```sh
npm ci
npm test
```

Run browser update-interface checks:

```sh
npx playwright install chromium
npm run test:browser
```

Run the quick core checks that gate every pull request and release (fast unit tests, launch and main-feature browser smoke tests, and the slower tests of the areas a change touches):

```sh
npm run test:core
```

On Windows, install Visual Studio Build Tools with the **C++ desktop workload and Windows SDK**, then run:

```bat
npm ci --ignore-scripts
scripts\build-windows.cmd
```

This produces `dist/Config_Inspector.exe`, `dist/Config_Inspector_Portable.zip`, its `.sha256` sidecar and the existing HTML/icon/checksum downloads, and runs Windows update replacement/rollback tests. The ZIP uses an explicit file allowlist and is CRC/hash checked against the exact executable; no local data or build-directory glob is packaged. Linux cross-compilation uses [webview/build.sh](webview/build.sh) with MinGW-w64. The standalone C++ protocol suite builds from `tests/update-protocol-tests.cpp` with C++17.

For an authorized application release:

1. Change `VERSION`, then run `python scripts/version.py` and `python webview/embed_features.py`.
2. Add release notes in `docs/releases/VERSION.md` using the actual version number and commit the changes to `main`.
3. The [build workflow](.github/workflows/build-release.yml) runs the quick core checks and Windows installation tests, then publishes only after checks pass. The complete regression and browser suite runs every night in the [nightly workflow](.github/workflows/nightly-full-tests.yml).

Keep the public download name `Config_Inspector.exe`. Installation preserves the user's chosen filename and folder. Existing published versions are not overwritten; documentation-only updates must not bump `VERSION`. For an existing version, the publish job only adds missing portable ZIP/sidecar assets from its downloaded, digest-verified published EXE, never the rebuilt CI binary. It refuses conflicting assets and never replaces `SHA256SUMS`. GitHub source archives provide versioned source downloads. No separate publishing credential or update service is needed.

The supplied editable SVG is the [canonical application icon](docs/ICONS.md); pinned build tooling derives the PNG/Windows ICO and verifies the embedded browser/native artwork for future releases.

Third-party WebView2 and public device-catalog notices are included in [webview](webview/). Native updater fixtures do not replace interactive WebView2 testing on Windows.

</details>
