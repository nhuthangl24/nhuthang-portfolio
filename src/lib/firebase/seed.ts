import { getAdminDb } from "@/lib/firebase/admin";

export async function seedInitialContentIfEmpty(): Promise<{ seeded: boolean; message: string }> {
  const db = getAdminDb();
  if (!db) {
    throw new Error("Firebase Admin chưa được cấu hình.");
  }

  const now = new Date().toISOString();
  const batch = db.batch();

  // 1. Portfolio profile
  const profileRef = db.collection("portfolio").doc("main");
  const profileSnap = await profileRef.get();
  if (!profileSnap.exists) {
    batch.set(profileRef, {
      displayName: "Lưu Như Thắng",
      eyebrow: "",
      headline: "Mình là Như Thắng, mình thích làm Network.",
      intro: "Đôi khi mình cũng viết lách linh tinh — từ ghi chép kỹ thuật, bài lab mạng cho tới vài dòng tâm sự sau giờ làm.",
      roleTitle: "Network & Information Security Engineer",
      objective:
        "Aim to continuously improve my skills and prepare for certification exams while contributing to the company’s growth. Eager to learn new technologies and apply them to deliver value in real-world projects.",
      email: "luunhuthang2402@gmail.com",
      phone: "0387591248",
      city: "Đà Nẵng",
      github: "https://github.com/nhuthangl24",
      linkedin: "https://linkedin.com/in/nhuthangluu",
      avatarUrl: "/images/avatar-cat.jpg",
      cvFileUrl: "/cv/NhuThang_CV.pdf",
      cvFileName: "NhuThang_CV.pdf",
      specialties: [
        { title: "Routing & Switching", description: "VLAN, Inter-VLAN Routing, OSPF, HSRP, EtherChannel, RSTP." },
        { title: "Bảo mật & NGFW", description: "FortiGate NGFW, pfSense, IPsec VPN, NAT, HA, ACL, MFA." },
        { title: "SOC & Giám sát", description: "Wazuh SIEM, OpenSearch, Snort IDS/IPS, ELK Stack, Checkmk." },
        { title: "Hệ thống & Tự động hoá", description: "Linux, Windows Server (AD DS, DNS, DHCP), Ansible, HAProxy." },
      ],
      updatedAt: now,
    });
  }

  // 2. Site Settings
  const settingsRef = db.collection("siteSettings").doc("main");
  const settingsSnap = await settingsRef.get();
  if (!settingsSnap.exists) {
    batch.set(settingsRef, {
      siteTitle: "nhuthang. — Network & Security Engineer Portfolio",
      siteDescription: "Lưu Như Thắng — Network & Information Security Engineer. Portfolio, Lab, Blog và góc tâm sự.",
      defaultOgImage: "",
      footerTagline: "Network & Information Security Engineer. Ghi lại những bài lab, kinh nghiệm thực tế và vài dòng tâm sự.",
      displayName: "Lưu Như Thắng",
      roleTitle: "Network & Information Security Engineer",
      email: "luunhuthang2402@gmail.com",
      githubUrl: "https://github.com/nhuthangl24",
      linkedinUrl: "https://linkedin.com/in/nhuthangluu",
      allowThemeToggle: true,
      defaultThoughtPrivate: true,
      moderateComments: true,
      allowCvDownload: true,
      updatedAt: now,
    });
  }

  // 3. Projects / Labs (only if collection is empty)
  const projCheck = await db.collection("projects").limit(1).get();
  if (projCheck.empty) {
    const labs = [
      {
        title: "Enterprise SOC & SIEM Platform",
        slug: "enterprise-soc-siem-platform",
        category: "Bảo mật",
        summary: "Distributed SOC architecture with Wazuh Master-Worker cluster, OpenSearch, Ansible, and HAProxy.",
        description:
          "Engineered a distributed Security Operations Center architecture utilizing a Wazuh Master-Worker cluster and OpenSearch for high-availability log analysis.",
        requirement: "Centralized high-availability SIEM log analysis and automated agent deployment across Linux & Windows.",
        approach: "Automated mass deployment via Ansible & Active Directory GPO, HAProxy zero-downtime load balancing, and Vector ECS log routing.",
        lesson: "Normalize logs to ECS early with Vector to keep OpenSearch queries fast and consistent.",
        configHeader: "haproxy · load balancer",
        configSnippet:
          "frontend wazuh_agent\n    bind *:1514\n    mode tcp\n    default_backend wazuh_workers",
        topologyVariant: "diamond",
        thumbnailUrl: "",
        galleryUrls: [],
        technologies: ["Wazuh", "OpenSearch", "Ansible", "HAProxy", "Vector"],
        demoUrl: "",
        sourceUrl: "https://github.com/nhuthangl24/wazuh-enterprise-soc-platform",
        featured: true,
        status: "published",
        seo: { title: "Enterprise SOC & SIEM Platform", description: "Wazuh Master-Worker cluster and OpenSearch SOC." },
        createdAt: now,
        updatedAt: now,
        publishedAt: now,
      },
      {
        title: "SOC - IPS / IDS / WAF Security Monitoring Platform",
        slug: "soc-ips-ids-waf-platform",
        category: "Bảo mật",
        summary: "Multi-layer cybersecurity platform integrating Firewall, WAF, Snort IDS/IPS, and ELK Stack.",
        description:
          "Developed a multi-layer cybersecurity platform integrating Firewall, WAF, IDS/IPS, and centralized log monitoring.",
        requirement: "Real-time threat detection and alerting across perimeter Firewall, WAF, and IDS/IPS.",
        approach: "Built real-time detection pipelines with Snort and ELK Stack dashboards for SOC incident monitoring.",
        lesson: "Tune Snort rules carefully to reduce false positives before enabling inline IPS blocking.",
        configHeader: "snort · alert rule",
        configSnippet:
          "alert tcp any any -> $HOME_NET 80 (msg:\"SQLi Attempt\"; content:\"UNION SELECT\"; sid:1000001; rev:1;)",
        topologyVariant: "line",
        thumbnailUrl: "",
        galleryUrls: [],
        technologies: ["Snort", "ELK Stack", "WAF", "Linux"],
        demoUrl: "",
        sourceUrl: "https://github.com/nhuthangl24/soc-ips-ids-waf-platform",
        featured: true,
        status: "published",
        seo: { title: "SOC - IPS / IDS / WAF Platform", description: "Snort and ELK Stack security monitoring." },
        createdAt: now,
        updatedAt: now,
        publishedAt: now,
      },
      {
        title: "School Network Infrastructure Design",
        slug: "school-network-infrastructure-design",
        category: "Routing",
        summary: "Scalable 3-tier campus network (Core, Distribution, Access) with VLAN, OSPF, HSRP, EtherChannel & RSTP.",
        description:
          "Designed and simulated a scalable network infrastructure for a high school using Cisco Packet Tracer based on a three-tier architecture.",
        requirement: "Segment administrative, library, lab, classroom, and guest zones with high availability.",
        approach: "Configured VLAN segmentation, Inter-VLAN Routing, ACLs, HSRP, EtherChannel, RSTP, and enterprise Wi-Fi.",
        lesson: "Document IP addressing and VLAN IDs before configuring trunking and HSRP priorities.",
        configHeader: "core-sw · vlan & hsrp",
        configSnippet:
          "interface vlan 10\n ip address 192.168.10.2 255.255.255.0\n standby 10 ip 192.168.10.1\n standby 10 priority 110",
        topologyVariant: "tree",
        thumbnailUrl: "",
        galleryUrls: [],
        technologies: ["VLAN", "OSPF", "HSRP", "EtherChannel", "RSTP", "ACL"],
        demoUrl: "",
        sourceUrl: "https://github.com/nhuthangl24/School-Network-Infrastructure-Design",
        featured: true,
        status: "published",
        seo: { title: "School Network Infrastructure Design", description: "3-tier Cisco campus network design." },
        createdAt: now,
        updatedAt: now,
        publishedAt: now,
      },
      {
        title: "Enterprise Network Monitoring System with Checkmk",
        slug: "enterprise-network-monitoring-checkmk",
        category: "Giám sát",
        summary: "Real-time NOC monitoring for network devices, servers, CPU, RAM, bandwidth, and service health.",
        description:
          "Built an enterprise-scale infrastructure monitoring system using Checkmk for network devices, servers, and services.",
        requirement: "Real-time visibility into infrastructure health, bandwidth, and uptime reporting.",
        approach: "Configured SNMP & agent checks, alert workflows, and NOC-style incident response dashboards.",
        lesson: "Set meaningful warning/critical thresholds to avoid alert fatigue.",
        configHeader: "snmp · monitoring",
        configSnippet: "snmp-server community MON_RO RO",
        topologyVariant: "branch",
        thumbnailUrl: "",
        galleryUrls: [],
        technologies: ["Checkmk", "Linux", "SNMP"],
        demoUrl: "",
        sourceUrl: "https://github.com/nhuthangl24/checkmk-network-monitoring",
        featured: false,
        status: "published",
        seo: { title: "Enterprise Network Monitoring with Checkmk", description: "Checkmk SNMP & NOC monitoring." },
        createdAt: now,
        updatedAt: now,
        publishedAt: now,
      },
      {
        title: "Next-Generation Firewall (NGFW) Configuration & Security",
        slug: "fortigate-ngfw-security-implementation",
        category: "Bảo mật",
        summary: "FortiGate NGFW in PNETLab: HA Active-Passive/Active-Active, IPsec VPN, SSL Inspection, IPS & AD MFA.",
        description:
          "Built a virtual network topology using PNETLab and configured FortiGate interfaces, NAT, OSPF, HA, IPsec VPN, and security profiles.",
        requirement: "Enterprise perimeter security with High Availability, VPN, and Active Directory MFA.",
        approach: "Configured SNAT/DNAT, HA Active-Passive/Active-Active, IPsec Site-to-Site, Captive Portal, and DLP/IPS profiles.",
        lesson: "Always verify NAT exemption and Phase 2 selectors when bringing up IPsec tunnels.",
        configHeader: "fortigate · ha & ipsec",
        configSnippet:
          "config system ha\n    set mode a-p\n    set group-name \"FG-HA\"\n    set priority 200\nend",
        topologyVariant: "diamond",
        thumbnailUrl: "",
        galleryUrls: [],
        technologies: ["FortiGate NGFW", "PNETLab", "IPsec VPN", "HA", "OSPF", "MFA"],
        demoUrl: "",
        sourceUrl: "",
        featured: false,
        status: "published",
        seo: { title: "FortiGate NGFW Security Implementation", description: "FortiGate HA, IPsec VPN, and security profiles." },
        createdAt: now,
        updatedAt: now,
        publishedAt: now,
      },
    ];
    for (const lab of labs) {
      batch.set(db.collection("projects").doc(), lab);
    }
  }

  // 4. Blog Posts (only if collection is empty)
  const postCheck = await db.collection("blogPosts").limit(1).get();
  if (postCheck.empty) {
    const posts = [
      {
        title: "Chia VLAN cho văn phòng nhỏ: làm sao cho gọn",
        slug: "chia-vlan-cho-van-phong-nho",
        category: "Switching",
        tags: ["VLAN", "Switching"],
        excerpt: "Văn phòng nhỏ không cần thiết kế cầu kỳ. Điều quan trọng là tách được nhóm người dùng, và sáu tháng sau đọc lại vẫn hiểu.",
        content:
          "Văn phòng nhỏ không cần thiết kế cầu kỳ. Điều quan trọng là tách được nhóm người dùng, và sáu tháng sau đọc lại vẫn hiểu.\n\n## Đặt số VLAN theo quy luật\n\nCho số VLAN khớp với dải IP, ví dụ VLAN 10 dùng `192.168.10.0/24`. Nhìn IP là biết máy nằm đâu.\n\n```cisco\nSW1(config)# vlan 10\nSW1(config-vlan)# name KETOAN\nSW1(config)# interface range gi0/1 - 8\nSW1(config-if-range)# switchport mode access\nSW1(config-if-range)# switchport access vlan 10\n```",
        coverImage: "",
        readingMinutes: 6,
        views: 420,
        featured: true,
        status: "published",
        seo: { title: "Chia VLAN cho văn phòng nhỏ", description: "Cách đặt số VLAN và dải IP gọn gàng dễ bảo trì." },
        createdAt: "2026-12-18T08:00:00.000Z",
        updatedAt: "2026-12-18T08:00:00.000Z",
        publishedAt: "2026-12-18T08:00:00.000Z",
      },
      {
        title: "Đọc gói tin bằng Wireshark cho người mới",
        slug: "doc-goi-tin-wireshark-cho-nguoi-moi",
        category: "Công cụ",
        tags: ["Wireshark", "Debug"],
        excerpt: "Mấy filter cơ bản giúp bắt đúng gói tin cần xem mà không bị ngợp.",
        content:
          "Khi mạng chập chờn, Wireshark là kính lúp tốt nhất.\n\n## Ba filter hay dùng nhất\n\n- `ip.addr == 192.168.10.5`\n- `tcp.flags.syn == 1 && tcp.flags.ack == 0`\n- `dns || icmp`",
        coverImage: "",
        readingMinutes: 5,
        views: 310,
        featured: false,
        status: "published",
        seo: { title: "Đọc gói tin bằng Wireshark", description: "Filter Wireshark cơ bản cho người mới." },
        createdAt: "2026-12-02T08:00:00.000Z",
        updatedAt: "2026-12-02T08:00:00.000Z",
        publishedAt: "2026-12-02T08:00:00.000Z",
      },
    ];
    for (const p of posts) {
      batch.set(db.collection("blogPosts").doc(), p);
    }
  }

  // 5. Thoughts (only if collection is empty)
  const thoughtCheck = await db.collection("thoughts").limit(1).get();
  if (thoughtCheck.empty) {
    const notes = [
      {
        content: "Link xanh hết, ping thông hết. Tối nay được ngủ ngon rồi.",
        mood: "yen",
        colorVariant: "yellow",
        status: "published",
        createdAt: "2026-12-22T20:00:00.000Z",
        updatedAt: "2026-12-22T20:00:00.000Z",
        publishedAt: "2026-12-22T20:00:00.000Z",
      },
      {
        content: "Có những ngày chẳng muốn giỏi, chỉ muốn được nghỉ.",
        mood: "buon",
        colorVariant: "blue",
        status: "published",
        createdAt: "2026-12-19T20:00:00.000Z",
        updatedAt: "2026-12-19T20:00:00.000Z",
        publishedAt: "2026-12-19T20:00:00.000Z",
      },
      {
        content: "Tự tìm ra lỗi loop sau ba tiếng. Vui như trúng số.",
        mood: "vui",
        colorVariant: "peach",
        status: "published",
        createdAt: "2026-12-15T20:00:00.000Z",
        updatedAt: "2026-12-15T20:00:00.000Z",
        publishedAt: "2026-12-15T20:00:00.000Z",
      },
      {
        content: "Ly cà phê sữa, một playlist cũ, không ai gọi báo rớt mạng.",
        mood: "yen",
        colorVariant: "green",
        status: "published",
        createdAt: "2026-12-09T20:00:00.000Z",
        updatedAt: "2026-12-09T20:00:00.000Z",
        publishedAt: "2026-12-09T20:00:00.000Z",
      },
    ];
    for (const n of notes) {
      batch.set(db.collection("thoughts").doc(), n);
    }
  }

  // 6. Experiences, Education, Skills
  const expCheck = await db.collection("experiences").limit(1).get();
  if (expCheck.empty) {
    batch.set(db.collection("experiences").doc(), {
      role: "Frontend Developer Intern",
      company: "ZKP Core Program – Da Nang, Vietnam",
      period: "Jul 2025 – Aug 2025",
      bullets: [
        "Developed frontend interfaces for ZK-based applications, enabling users to interact with privacy-preserving systems.",
        "Integrated smart contracts and ZK proof verification flows into the UI, supporting both on-chain and off-chain interactions.",
        "Collaborated with backend and ZK engineers to connect Circom/SnarkJS circuits with user-facing components.",
        "Built a demo dApp showcasing privacy-preserving logic, combining frontend, smart contracts, and Zero-Knowledge circuits.",
      ],
      visible: true,
      order: 1,
    });
  }

  const eduCheck = await db.collection("education").limit(1).get();
  if (eduCheck.empty) {
    batch.set(db.collection("education").doc(), {
      major: "Network and Information Security Engineer",
      school: "Vietnam-Korea University of Information and Communication Technology (VKU)",
      period: "Oct 2022 – Jan 2027",
      bullets: [],
      visible: true,
      order: 1,
    });
  }

  const skillCheck = await db.collection("skills").limit(1).get();
  if (skillCheck.empty) {
    batch.set(db.collection("skills").doc(), {
      category: "Mạng & Hạ tầng",
      items: ["TCP/IP", "Routing & Switching", "VLAN", "OSPF", "HSRP", "RSTP"],
      order: 1,
    });
    batch.set(db.collection("skills").doc(), {
      category: "Bảo mật & Firewall",
      items: ["Firewall", "FortiGate NGFW", "pfSense", "IPsec VPN", "ACL", "Wazuh", "Snort"],
      order: 2,
    });
    batch.set(db.collection("skills").doc(), {
      category: "Hệ thống & Công cụ",
      items: ["Linux", "Windows Server (AD DS, DNS, DHCP)", "Checkmk", "ELK Stack", "Ansible", "EVE-NG", "PNETLab"],
      order: 3,
    });
  }

  await batch.commit();
  return { seeded: true, message: "Đã khởi tạo dữ liệu mẫu vào Firestore." };
}
