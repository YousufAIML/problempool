-- ============================================================
-- Content backfill: clean hackathon imports, fill missing "who faces it",
-- and assign career-track tags to the hackathon imports.
-- ============================================================
-- Scope:
--   - 40 approved hackathon imports: rewritten title, readable description,
--     who_faces_it, and career tracks (includes hidden project_based grouping tag).
--   - 90 approved user-submitted problems missing who_faces_it: fill that field only.
-- Does not alter other rows or the public problem count.
-- Safe to run more than once.

begin;

update public.problems as p
set title = v.title,
    description = v.description,
    who_faces_it = v.who_faces_it
from (values
  ('910df174-2955-489a-9f56-0f4621803476'::uuid, 'Improved Onion Storage Technology to Extend Shelf Life',
   'Onion farmers currently store produce in naturally ventilated structures exposed to extreme temperatures and humidity, causing high losses and seasonal price volatility. Improved storage technology can ensure availability between seasons and stabilize prices for consumers.

Features
- Cost-effective materials and structure designs that manage temperature and humidity
- Integration of solar power, plasma, irradiation, nanotechnology, and IoT sensors
- AI/ML analytics for monitoring and predicting storage conditions
- Scalability for farm-level, rural, and urban markets
- Reduction of physiological weight loss, rotting, and sprouting

Why It Matters
- Nearly 30-40% of onions are lost during storage, exceeding 50% in calamities
- Losses create stress on demand and supply chains
- Extending shelf life improves farmer returns and consumer price stability',
   'Onion farmers and supply chain stakeholders'),
  ('a3fbd544-23be-4046-8db3-7e89c1bf7326'::uuid, 'AI-Powered Crop Yield Prediction and Optimization',
   'An AI-based platform predicts crop yields using historical agricultural data, weather patterns, and soil health metrics. It offers actionable recommendations for irrigation, fertilization, and pest control tailored to specific crops and regional conditions, helping farmers improve productivity.

Features
- Predict crop yields with machine learning models such as regression and neural networks
- Provide crop-specific recommendations for irrigation, fertilization, and pest control
- Support regional languages for accessibility
- Integrate real-time weather and soil data via APIs
- Deliver insights through a web/mobile application

Expected Outcome
- Increase small-scale farmers’ productivity by at least 10% through data-driven insights
- Provide a scalable software solution that can be deployed across diverse regions

Technical Feasibility
- Leverages open-source agricultural datasets
- Uses machine learning models trained on historical data
- Connects to external APIs for real-time environmental data',
   'Small-scale farmers'),
  ('76467140-48ab-4431-9130-15e6e356bbdc'::uuid, 'Blockchain-Based Supply Chain Transparency for Agricultural Produce',
   'A blockchain system tracks agricultural produce from farm to consumer, ensuring transparent pricing, quality, and origin. Stakeholders such as farmers, distributors, retailers, and consumers can verify transactions and reduce exploitation in the supply chain.

Features
- Decentralized platform with a user-friendly interface for farmers and consumers
- Smart contracts automate tracking and enforce rules
- QR code integration enables consumer access to product history
- Deployable on low-cost hardware or cloud infrastructure
- Built on existing blockchain frameworks such as Ethereum or Hyperledger',
   'Farmers, distributors, retailers, and consumers'),
  ('c71b72a7-fe3f-4af1-8231-97f730273fbe'::uuid, 'AI Platform Unifying Oceanographic, Fisheries, and Molecular Biodiversity Data',
   'Marine research agencies collect diverse, complex, multidisciplinary datasets—physical, chemical, and biological oceanography; fish abundance, species diversity, life history traits, and ecomorphology; fish taxonomy and otolith morphology; and molecular biology data, including environmental DNA for species detection and biodiversity assessments. These datasets exist across structured, semi-structured, and unstructured formats and are stored in siloed systems, making cross-domain integration, real-time visualization, and advanced analytics nearly impossible.

This creates a major bottleneck for marine scientists, conservationists, and policymakers who need data-driven decisions for ecosystem conservation and fisheries management. The goal is to build an AI-enabled digital platform that integrates heterogeneous, high-volume datasets from oceanography, taxonomy, morphology, and molecular biology into a single unified system.

Features
- Automated data ingestion, standardization, and metadata tagging using internationally accepted formats
- Cross-disciplinary correlation analysis of how ocean parameters influence biodiversity, fish distribution, and ecosystem health
- Interactive modules for otolith shape and morphometrics visualization
- Taxonomic classification and species identification tools
- Molecular/eDNA data storage, retrieval, and species matching
- Cloud-ready web platform prototype
- Scalable backend architecture with modular ingestion pipelines
- Visualization tools for oceanographic and biodiversity trends
- Well-documented APIs and user manuals',
   'Marine scientists, conservationists, and policymakers'),
  ('d4a8e20b-6f11-4070-9060-b0cbebb29683'::uuid, 'Renewable Energy Monitoring System for Microgrids',
   'Develop an IoT-based monitoring system for solar or wind microgrids in rural areas, providing real-time data on energy generation, storage, and consumption. The system alerts users to inefficiencies or maintenance needs, helping operators keep the microgrid running smoothly.

Features
- Real-time monitoring of generation, storage, and consumption
- Alert system for inefficiencies and maintenance
- Mobile app for community operators to manage energy distribution
- Hardware-software prototype using affordable IoT sensors such as Raspberry Pi and Arduino
- Cloud-based analytics compatible with existing microgrid setups',
   'Rural community operators managing solar or wind microgrids'),
  ('403fc471-839d-45e3-bfd7-586b391b6c80'::uuid, 'Gamified Learning Platform for Rural Education',
   'Build a gamified digital platform to enhance learning outcomes for students in rural schools grades 6-12, focusing on STEM subjects. The platform uses interactive games, multilingual content, and offline access to engage students with limited internet connectivity.

Features
- Interactive games designed for STEM learning
- Multilingual content to support diverse languages
- Offline-capable web or mobile app
- Analytics dashboard for teachers to track student progress
- Deployable on low-cost devices

Expected Outcome
- Increase student engagement by 15%
- Provide teachers with actionable insights into learning progress

Technical Feasibility
- HTML5/CSS for offline-compatible web apps
- Integration with open-source gamification frameworks
- Localized content delivery for multiple languages',
   'Students in rural schools grades 6-12 and their teachers'),
  ('af5785ce-8cf2-44c5-ae67-5c42e467a47e'::uuid, 'AI-Driven Public Health Chatbot for Disease Awareness',
   'A multilingual AI chatbot will educate rural and semi-urban populations about preventive healthcare, disease symptoms, and vaccination schedules. It will integrate with government health databases and provide real-time alerts for outbreaks.

Features
- Multilingual support
- Integration with government health databases
- Real-time outbreak alerts
- Accessible via WhatsApp or SMS
- 80% accuracy in answering health queries
- 20% increase in awareness in target communities

Technical Feasibility
- Built with NLP frameworks such as Rasa or Dialogflow
- APIs for health data integration
- Deployable on cloud platforms for scalability',
   'Rural and semi-urban populations in developing regions'),
  ('ded3abf8-4501-4168-993f-a48c70055051'::uuid, 'Integrated Platform for Crowdsourced Ocean Hazard Reporting and Social Media Analytics',
   'Coastal regions are vulnerable to hazards such as tsunamis, storm surges, high waves, coastal currents, and abnormal sea behaviour. Agencies provide early warnings from satellite data, sensors, and numerical models, but real-time field reports from citizens and local communities are often unavailable or delayed. Insights from public social media discussions during hazard events also remain untapped, even though they can reveal ground realities, public awareness, and how information spreads.

A unified platform lets citizens, coastal residents, volunteers, and disaster managers report observations during hazardous ocean events and monitor public communication trends.

Features
- Geotagged reports with photos or videos via a mobile/web app
- Role-based access for citizens, officials, and analysts
- Real-time crowdsourced data aggregation and dynamic dashboard visualization
- Interactive map with hotspots generated from report density, keyword frequency, or verified incidents
- Filters by location, event type, date, and source
- Social media feed integration and NLP text classification to extract hazard discussions and trends
- Tools for emergency response agencies to understand the scale, urgency, and sentiment of events
- Multilingual access and offline data collection with later sync
- Backend database and API integration with early warning systems
- NLP engine for hazard post detection and engagement metrics',
   'Coastal residents, volunteers, disaster managers, and government agencies'),
  ('51c4cf7f-f435-418c-9172-12d977df4130'::uuid, 'Smart Waste Segregation and Recycling System',
   'An IoT-enabled system that uses sensors and machine learning to automatically classify household waste into organic, recyclable, and hazardous categories at the source. The device connects to municipal waste management networks to streamline collection and recycling processes.

The prototype aims for 90% accuracy in waste classification and includes a mobile app that allows residents to monitor their disposal habits and earn incentives for recycling.

Features
- Sensors such as cameras and weight sensors capture waste characteristics
- Convolutional neural networks identify waste type in real time
- Data is transmitted to municipal systems for optimized collection routes
- Mobile app provides feedback, tracking, and incentive rewards

Technical Feasibility
- Uses affordable, commercially available sensors
- ML models can be trained on publicly available waste image datasets
- Edge computing or cloud integration supports scalability in urban and semi-urban areas',
   'Municipal waste management authorities and households'),
  ('dc15e310-c75b-41d8-b6fb-2f37a4260415'::uuid, 'Smart Traffic Management System for Urban Congestion',
   'Design an AI-based traffic management system to optimize signal timings and reduce congestion in urban areas. The system analyzes real-time traffic data from cameras and IoT sensors to predict and mitigate bottlenecks.

Features
- Real-time traffic data ingestion from cameras and IoT sensors
- Computer vision for vehicle detection and counting
- Reinforcement learning model to predict traffic flow and suggest signal timings
- Dashboard for traffic authorities to monitor conditions and control signals
- Simulation capability to evaluate average commute time reduction

Expected Outcome
- Software prototype that reduces average commute time by 10% in a simulated urban environment
- Operational dashboard for traffic authorities

Technical Feasibility
- Uses OpenCV for computer vision
- Reinforcement learning framework for traffic prediction
- Integration with existing traffic camera networks',
   'Traffic authorities and commuters in urban areas'),
  ('539d14c1-7fb3-4d1c-a1e1-746f911a80e5'::uuid, 'Crowdsourced Civic Issue Reporting and Resolution System',
   'Local governments struggle to quickly identify, prioritize, and resolve everyday civic problems such as potholes, broken streetlights, and overflowing trash bins. Citizens report these issues daily, but current systems lack efficient tracking, limiting municipal responsiveness.

A mobile-first solution bridges this gap by letting community members submit real-time reports with photos, automatic location tagging, and voice or text descriptions. Reports populate a central dashboard with a live map, highlighting priority areas based on volume or urgency.

Features
- Mobile interface for photo, location, and voice/text submissions
- Live interactive map of reported issues
- Dashboard for staff to filter, categorize, and assign reports
- Automated routing to relevant departments based on type and location
- Real-time updates and notifications for users
- Analytics on reporting trends, response times, and system effectiveness
- Scalable backend for high volumes of multimedia and concurrent users
- APIs for future integrations

Why It Matters
Efficient issue tracking increases civic engagement, improves government accountability, and speeds up resolution of public infrastructure problems.',
   'Local government staff and municipal residents'),
  ('dcc14758-f7f2-4347-b2f9-c595c73f86a5'::uuid, 'Blockchain-Based Blue Carbon Registry and MRV System',
   'A decentralized, verifiable monitoring, reporting, and verification system for blue carbon ecosystems is needed to ensure transparency, accuracy, and carbon credit generation. The proposed solution uses blockchain to immutably store verified plantation and restoration data, tokenizes carbon credits with smart contracts, and integrates field data from mobile apps and drones. This platform enables NGOs, communities, and coastal cooperatives to participate in carbon credit markets while providing conservation agencies with admin tools.

Features
- Immutable storage of verified blue carbon data on blockchain
- Smart contracts that tokenize carbon credits
- Mobile interface for field data uploads
- Admin tools for conservation agencies
- Integration of drone and app data streams',
   'NGOs, communities, and coastal cooperatives'),
  ('d4871e59-2133-4317-8ba9-bb4e24468cb6'::uuid, 'Cloud-Based Practice Management and Nutrient Analysis for Traditional Medicine Dietitians',
   'Traditional medicine clinics still prescribe diet charts by hand, which limits efficiency and consistency. Practitioners lack a tool that blends modern nutritional science with traditional dietary concepts such as heating/cooling properties and taste profiles.

The platform will provide a dynamic food database of 8,000+ items, automated diet chart generation that balances macro- and micro-nutrients while respecting traditional principles, and a patient management module with detailed health and dietary profiles. It will integrate with hospital information systems, support mobile and tablet use, and comply with health data regulations.

Features
- Scientifically calculated nutrient data for diverse food categories
- Customization for men, women, and children across age groups
- Dynamic food database of 8,000+ items covering regional, multicultural, and international cuisines
- Automated diet chart generation with nutritionally balanced, tradition-compliant plans
- Patient management module with profiles covering age, gender, dietary habits, meal frequency, digestion, water intake, and other health parameters
- Recipe-based diet charts with automated nutrient analysis
- Security and compliance aligned with health data regulations such as HIPAA
- Clean UX and printable diet charts and reports
- Integration with hospital information systems or EHRs
- Mobile and tablet support',
   'Traditional medicine dietitians and clinic staff'),
  ('f6dfb456-174d-4201-8e1e-9a28da7213ad'::uuid, 'AI-Based Internship Recommendation Engine for Public Programs',
   'Large public internship programs receive applications from youth across the country, including rural areas, underserved districts, urban slums, and remote colleges. Many candidates are first-generation learners with limited digital exposure and no prior internship experience. With hundreds of internships listed on the portal, it becomes difficult for such candidates to identify which ones match their skills, interests, or aspirations, leading to misaligned applications and missed opportunities.

Build a simple, lightweight AI-based recommendation engine that suggests the most relevant internships to each candidate based on their profile, academic background, interests, and location preferences. The system should be user-friendly, mobile-compatible, and work well even for users with low digital literacy. It should offer 3-5 personalized suggestions instead of a long list, use a rule-based or lightweight ML model, adapt to local language use, and be simple enough to integrate with existing internship portals.

Features
- Capture basic candidate inputs: education, skills, sector interests, location
- Generate 3-5 internship recommendations
- Display results in a clear, user-friendly format such as cards or a simple list
- Support mobile devices and low digital literacy users
- Adapt to local language use
- Lightweight rule-based or ML model for quick integration
- Easy integration with existing internship portals',
   'First-generation learners applying to public internship programs'),
  ('33577b03-6f62-41a4-a201-33d938a8615f'::uuid, 'Wellness Therapy Management and Scheduling Platform',
   'Traditional wellness therapies are gaining global recognition for detoxification, rejuvenation, and chronic disease management, but the lack of dedicated management software leads to inefficient manual scheduling and documentation, inconsistent therapy quality across centers, and limited digital patient management. This platform automates therapy scheduling for patients and practitioners, sends customizable notifications about pre- and post-procedure precautions, tracks real-time progress, and visualizes improvements with graphs and progress bars. An integrated feedback loop allows patients to report symptoms or improvements after each session, enabling schedules or precautions to be refined.

Features
- Automated therapy scheduling for patients and practitioners
- Customizable notifications via in-app, SMS, and email
- Real-time therapy tracking for patients and practitioners
- Graphs and progress bars to visualize improvements
- Feedback loop for symptom, side-effect, and improvement reporting',
   'Health care providers offering wellness therapies and their patients'),
  ('f524957a-0c06-42b5-b471-5ac3b886573a'::uuid, 'API Integration of Traditional Medicine Terminology with ICD-11 in EMR',
   'Health systems are moving from paper records to interoperable digital platforms. Traditional-medicine coding systems and biomedical classifications must be harmonized within Electronic Medical Record (EMR) platforms to enable accurate clinical documentation, decision support, and interoperability.

The project requires designing and prototyping an API integration that brings traditional-medicine terminologies and the WHO ICD-11 Traditional Medicine Module 2 (TM2) and Biomedicine into a FHIR-compliant EMR system. Clinicians should be able to record traditional-medicine diagnoses and automatically map them to global ICD-11 identifiers, supporting dual coding for interoperability, analytics, and insurance claims.

Features
- FHIR-compliant CodeSystem for traditional-medicine codes linked to WHO ICD-11 (TM2 and Biomedicine) and compliant with ICD-11 coding rules
- REST endpoint for auto-complete value-set lookup
- Translation operation converting traditional-medicine codes to TM2 codes
- Encounter upload endpoint that ingests FHIR Bundles with both code systems
- OAuth 2.0-secured access with audit-ready metadata
- Simple web or CLI interface to search terms, see mapped TM2 codes, and construct a FHIR ProblemList entry
- Version tracking and consent metadata aligned with FHIR R4, ISO 22600, and SNOMED CT/LOINC semantics

The demonstration will ingest a terminology export, generate FHIR CodeSystem and ConceptMap resources, fetch TM2 and Biomedicine updates from the WHO ICD-API, and merge them into the service.',
   'Health system developers, EMR vendors, and clinical informaticists in hospitals and clinics'),
  ('6f9921c9-3ec6-450d-b146-69c2fd179b7b'::uuid, 'Smart Classroom and Timetable Scheduler',
   'Higher education institutions struggle with class scheduling due to limited infrastructure, faculty constraints, elective courses, and overlapping departmental needs. Manual timetable creation often results in clashes, underused rooms, uneven workloads, and dissatisfaction among students and faculty.

A web-based platform is needed to generate optimized timetables that maximize room utilization, balance faculty and student workloads, and meet learning outcomes. The system will allow authorized staff to input variables such as room counts, student batches, subject requirements, faculty availability, and special fixed slots. It will produce multiple optimized schedules, provide a review and approval workflow, suggest rearrangements when optimal solutions are unavailable, and support multi-department and multi-shift scheduling.

Features
- User login for authorized personnel
- Data entry for rooms, batches, subjects, faculty availability, and special classes
- Generation of multiple optimized timetables
- Review and approval workflow
- Suggestion engine for rearrangements
- Multi-department and multi-shift scheduling support',
   'College administrators, scheduling staff, faculty, and students in higher education institutions'),
  ('b305eb60-e2b9-43a0-bd95-975547b89711'::uuid, 'AI-Enabled E-Tongue for Objective Herbal Quality Assessment',
   'Traditional medicine relies on taste to identify and classify herbs, but human perception is subjective and inconsistent. This leads to variability in quality and difficulty detecting adulteration.

An AI-enabled e-tongue system can objectively detect taste modalities and correlate them with phytochemical profiles, providing a rapid, non-destructive quality assessment tool.

Features
- Multi-sensor array detecting sweet, sour, salty, bitter, pungent, and astringent
- Threshold detection module for minimum perceptible concentration of each taste compound
- Integration with HPTLC, FTIR, LC-MS for chemical profiling
- ML models trained on taste and chemical fingerprints
- Smart alerts for adulteration or substandard quality
- Cloud-compatible database for continuous learning and sample updates',
   'Herbal manufacturers, quality assurance teams, regulatory bodies, and consumers seeking reliable herbal products'),
  ('4e22a40d-e350-48bd-9aac-39a07ea320cb'::uuid, 'Digital Authenticity Validator for Academic Credentials',
   'Higher education institutions, employers, and government agencies face increasing fraud with fake degrees and forged certificates. Current verification relies on manual checks, emails, and outdated databases, causing delays and inconsistencies.

A secure, scalable digital platform is needed to authenticate academic credentials across Jharkhand. The system will cross-verify uploaded documents (PDFs, scans) with institutional databases using metadata, QR codes, signatures, or embedded hashes. It will detect anomalies such as tampered grades, forged seals, invalid certificate numbers, non-existent institutions, and duplicate documents.

Features
- Upload interface for employers, institutions, and agencies
- OCR extraction of key details (name, roll number, marks, certificate ID)
- Matching against a verified database (centralized or decentralized)
- Flagging of mismatches or formatting inconsistencies
- Digital watermark or blockchain support for new certificates
- Institution integration module for bulk or real-time uploads
- Admin dashboard for monitoring verification activity, detecting forgery trends, and blacklisting offenders
- Alert system for invalid or forged entries
- Data privacy and access control measures

Why It Matters
This solution protects institutional reputation, safeguards student achievements, and restores public trust in academic credentials.',
   'Higher education institutions, employers, and government agencies in Jharkhand'),
  ('c13a091f-b981-495b-a451-fabe64c9c2e1'::uuid, 'AI-Based Crop Recommendation for Farmers',
   'Farmers often lack timely, personalized agricultural support, facing language barriers and limited reach of traditional advisory services. This reduces the effectiveness of existing solutions and limits income potential.

An AI-driven decision support system will determine real-time soil properties (pH, moisture, nutrients) from satellite data or IoT sensors, integrate localized weather forecasts, past crop rotation, and market demand. A machine learning model will recommend the most suitable crops, forecast yield, profit margins, and sustainability scores.

The platform will be a mobile application with a simple multilingual interface, supporting voice and chat in local languages, image and text interactions, and offline operation for low-connectivity regions.

Features
- Real-time soil property estimation from satellite or IoT data
- Integration of localized weather, crop history, and market trends
- Machine-learning crop recommendation with yield, profit, and sustainability forecasts
- Multilingual voice, chat, and image input
- Offline functionality for low-connectivity areas',
   'Farmers who lack timely, personalized agricultural support'),
  ('b0500b8a-4a5a-4eb7-890e-6973ee062249'::uuid, 'Intelligent Pesticide Sprinkler Controlled by Plant Infection Level',
   'Excessive and indiscriminate pesticide use in agriculture harms soil, water, beneficial insects, and human health. Traditional spraying applies chemicals uniformly, wasting resources and causing contamination. Many farmers lack affordable, automated systems to monitor crop health and adjust pesticide application accordingly. An intelligent system that detects pest or disease infection in individual plants and regulates pesticide dispensing can reduce waste, lower costs, and promote sustainable farming.

Features
- Sensors, cameras, and AI algorithms to detect infection levels
- IoT-controlled sprayer that dispenses pesticides only where needed
- Mobile or web interface for farmers to monitor plant health and control the system remotely',
   'Farmers of all scales, agricultural extension officers, and environmental agencies'),
  ('f6a37c8a-7d59-4260-87e3-818bafbd2dc3'::uuid, 'Automated Student Attendance Monitoring and Analytics System',
   'Attendance tracking in most colleges is still done manually, usually through roll calls or paper registers. This consumes valuable teaching time and often leads to errors such as incorrect entries or proxy attendance. In larger classes, the issue becomes even harder to manage. Faculty and administrators lack easy access to attendance insights, making it difficult to identify students at risk or to track patterns in engagement. As education undergoes digital transformation, continuing to rely on outdated systems creates unnecessary inefficiencies and delays.

Features
- Automated attendance using QR codes, biometrics, or facial recognition
- Cloud-based dashboard for administrators and faculty to review attendance records
- Analytics to identify attendance trends and student engagement levels
- Compatibility with both offline and online classes

Why It Matters
- Saves valuable teaching time otherwise wasted on manual attendance
- Reduces errors and eliminates the problem of proxy attendance
- Provides actionable insights for faculty to identify disengaged or struggling students
- Enhances transparency and accountability in academic processes
- Supports digital transformation of higher education institutions',
   'Students, faculty, and academic administrators in higher education institutions'),
  ('9352d587-7252-4a5e-bce1-323129b0247f'::uuid, 'Waste Segregation Monitoring System for Municipalities',
   'City governments struggle with improper waste segregation at the household level, leading to inefficiencies in waste processing and increased landfill burden. Despite awareness campaigns, compliance remains low due to a lack of monitoring and feedback mechanisms. This issue is widespread in urban areas with high waste generation.

Build an IoT-based system or mobile app to monitor segregation at collection points, provide real-time feedback to households on compliance, and generate compliance reports for local authorities to enforce better waste management.

Features
- IoT sensors at collection points
- Mobile app for household feedback
- Real-time compliance dashboards
- Automated compliance reports for authorities',
   'Municipal governments and residents'),
  ('566788af-2ac2-47cf-bb78-d2f10a681bb5'::uuid, 'Telemedicine Access for Rural Healthcare',
   'Rural districts often face significant healthcare challenges. Local hospitals may operate at less than 50 % staff capacity, forcing patients from surrounding villages to travel long distances, miss work, and find specialists unavailable or medicines out of stock. Poor road conditions and sanitation further hinder access, worsening health outcomes and increasing financial strain.

A multilingual telemedicine app is needed for video consultations with doctors, digital health records accessible offline for rural patients, real-time updates on medicine availability at local pharmacies, and an AI-powered symptom checker optimized for low-bandwidth areas. The solution should be scalable to other rural regions.

Features
- Multilingual video consultation platform
- Offline-accessible digital health records
- Real-time pharmacy medicine availability updates
- AI-powered symptom checker for low-bandwidth use
- Scalability to other rural regions',
   'Rural patients, hospital staff, local health departments, pharmacies, and daily-wage workers and farmers'),
  ('688d223c-9e44-4d2b-8034-d87036e5a47c'::uuid, 'AI-Based Laser QR Code Marking for Railway Track Fittings',
   'Railway operators purchase millions of track fittings each year, including elastic rail clips, liners, rail pads, and sleepers.  There is no unified system to mark, identify, and track these components, nor to integrate inspection and supply data with asset-management portals.  This gap hampers quality assessment and performance management.

A unified solution is needed that applies durable laser-based QR code markings to bulk supply items and provides a software layer for mobile scanning and AI-driven reporting.  Field teams can quickly identify fittings and retrieve vendor lot numbers, supply dates, warranty periods, and inspection histories, while the system flags exceptions for quality monitoring.

Features
- Durable laser-printed QR codes on bulk track fittings
- Mobile scanning app linked to asset-management portals
- AI extraction of vendor, lot, supply date, warranty, and inspection data
- Exception flagging for quality monitoring
- Integrated inventory and performance reporting

Why It Matters
- Enables traceability and rapid identification of track components
- Improves quality control and maintenance planning
- Reduces downtime and enhances safety
- Supports data-driven decision making across supply and service chains',
   'Railway operators and maintenance teams'),
  ('f5955566-beb2-49dd-9f72-96faa622c0d3'::uuid, 'Maximizing Section Throughput with AI-Powered Train Traffic Control',
   'Railway networks rely on experienced traffic controllers to manage train movements. As congestion and operational complexity grow, the manual approach struggles to allocate limited track resources optimally.

The challenge is a large-scale combinatorial optimization problem with constraints such as safety, signalling, platform availability, schedules, and priorities. The goal is to build an intelligent decision-support system that assists controllers in making real-time, conflict-free decisions.

Features
- Model constraints, priorities, and operational rules using operations research and AI
- Generate conflict-free, feasible schedules dynamically
- Maximize section throughput and minimize overall travel time
- Rapid re-optimization under disruptions
- What-if simulation and scenario analysis for routing, holding, and platform allocation
- User-friendly interface with clear recommendations, explanations, and override capabilities
- Secure API integration with existing control systems and data sources
- Audit trails, performance dashboards, and KPIs such as punctuality, average delay, throughput, and utilization',
   'Train traffic controllers and railway operations staff'),
  ('aecc22b0-d9eb-41e3-aee8-b6241caf33d6'::uuid, 'Offline Digital Learning Platform for Rural Schools',
   'Many rural public schools lack modern computer infrastructure, reliable internet, and quality digital resources. Teachers and students struggle with outdated systems, leading to low digital literacy and widening the rural-urban education gap.

The solution is a mobile and web-based learning app that works offline, offers interactive lessons in local languages, includes digital literacy modules for rural students, and provides teacher dashboards to track progress. It is optimized for low-end devices and poor connectivity.

Features
- Offline functionality for low-bandwidth environments
- Interactive lessons in local languages
- Digital literacy modules tailored to rural learners
- Teacher dashboards to monitor student progress
- Optimized for low-end devices

Who faces it

Rural school students, teachers, administrators, parents, and local education departments',
   'Rural school students, teachers, administrators, parents, and local education departments'),
  ('5fd3cd64-9177-4551-b24b-d89b84fc1aa0'::uuid, 'Digital Platform for Centralized Alumni Data Management and Engagement',
   'Educational institutions often lack a reliable, centralized system to manage alumni data. After graduation, contact details, academic records, and career updates become scattered across multiple platforms or are lost, leaving alumni communication limited to informal WhatsApp groups or outdated mailing lists. This gap hampers long-term engagement and reduces opportunities for events, mentoring, internships, and fundraising.

A structured alumni management system is essential to strengthen institutional relationships, provide mentorship and internship opportunities, enhance fundraising, and build community credibility.

Features
- Centralized storage and real-time update of alumni data
- Communication tools for newsletters, announcements, and direct messaging
- Networking and event management capabilities
- Secure tracking of career progress, mentorship matches, and donation records
- User-friendly interface for administrators and alumni

Why It Matters
- Enables targeted outreach and sustained alumni engagement
- Unlocks new fundraising and partnership opportunities
- Supports career services and community building
- Improves institutional reputation and alumni satisfaction',
   'University administrators and alumni associations'),
  ('75fef220-f856-44c1-bfae-46c25dfcdcca'::uuid, 'Automated Attendance System for Rural Schools',
   'Many rural schools rely on manual attendance systems, which are time-consuming and prone to errors. Teachers spend significant time marking attendance, reducing instructional time. Inaccurate records can also lead to discrepancies in government reporting for programs such as school meal schemes.

Build a low-cost, user-friendly software or mobile application that automates attendance using facial recognition or RFID-based systems and requires minimal infrastructure and training for deployment in rural schools.

Features
- Facial recognition or RFID-based attendance capture
- Minimal infrastructure requirements
- Easy to use interface for teachers and administrators
- Generates accurate attendance reports for government reporting

Why It Matters
Accurate attendance records improve instructional time, reduce administrative burden, and ensure compliance with government programs.',
   'School administrators, teachers, students, and education departments in rural areas'),
  ('5a32fd5e-20f3-4741-8f04-ecd4dc47a574'::uuid, 'Real-Time Public Transport Tracking for Small Cities',
   'Small cities lack real-time bus tracking, causing commuter inconvenience, overcrowding, and wasted time. The absence of digital tools limits reliable schedules and reduces public transport use.

A mobile or web platform is needed that integrates GPS data to show real-time bus locations, estimated arrival times, and route information. The solution must work in low-bandwidth environments typical of smaller towns.

Features
- Real-time bus location display
- Estimated arrival times
- Route information
- Low-bandwidth optimization

Who faces it

Commuters, local transport authorities, and municipal governments',
   'Commuters, local transport authorities, and municipal governments'),
  ('ec72e5dc-b18c-4913-9786-763fc198f784'::uuid, 'Smart Crop Advisory System for Small and Marginal Farmers',
   'Many small and marginal farmers rely on traditional knowledge, local shopkeepers, or guesswork for crop selection, pest control, and fertilizer use. They lack access to personalized, real-time advisory services that account for soil type, weather conditions, and crop history, leading to poor yield, excessive input costs, and environmental degradation.

Build a multilingual, AI-based mobile app or chatbot that provides real-time, location-specific crop advisory; soil health and fertilizer guidance; weather-based alerts; pest and disease detection via image uploads; market price tracking; voice support for low-literacy users; and feedback collection for continuous improvement.

Features
- Real-time, location-specific crop advisory
- Soil health and fertilizer guidance
- Weather-based alerts
- Pest and disease detection via image uploads
- Market price tracking
- Voice support for low-literacy users
- Feedback collection for continuous improvement',
   'Smallholder farmers, agricultural extension officers, and agri-tech stakeholders'),
  ('06abc619-cb25-4320-a636-34658f55e5b1'::uuid, 'Community Health Monitoring and Early Warning System for Waterborne Diseases',
   'Waterborne diseases such as diarrhea, cholera, typhoid, and hepatitis A remain common in rural and underserved communities, especially during rainy seasons. Outbreaks are linked to contaminated water sources, poor sanitation infrastructure, and delayed medical response, while remoteness makes it difficult for health workers to monitor and respond in time.

A smart health surveillance and early warning system can help local clinics, community health workers, and authorities detect outbreaks sooner.

Features
- Collect health data from local clinics, community health workers, and volunteers via mobile apps or SMS
- Use AI/ML models to detect patterns and predict potential outbreaks from symptoms, water quality reports, and seasonal trends
- Integrate water testing kits or IoT sensors to monitor contamination
- Send real-time alerts to health authorities and local leaders
- Provide a multilingual, offline-capable mobile interface for community reporting and awareness
- Offer dashboards to visualize hotspots, track interventions, and allocate resources
- Include educational modules for hygiene awareness and disease prevention',
   'Rural health workers, local community leaders, and public health authorities in underserved areas'),
  ('ddf1d46a-667a-45ce-a657-bc37e8e909a7'::uuid, 'Gamified Environmental Education Platform for Schools and Colleges',
   'Environmental education in many schools and colleges is largely theoretical, with students taught textbook content that rarely connects to real-world ecological issues or personal responsibility.

There is a gap in engaging tools that motivate students to adopt eco-friendly practices and understand the direct consequences of their lifestyle choices. A gamified mobile/web platform will deliver interactive lessons, challenges, quizzes, and real-world tasks such as tree-planting and waste segregation. It will track eco-points for school-level competitions and reward sustainable practices with digital badges and recognition.

Features
- Interactive lessons on environmental issues
- Challenges and quizzes that earn eco-points
- Real-world tasks like tree-planting and waste segregation
- Tracking of eco-points for school competitions
- Digital badges and recognition for sustainable practices',
   'School and college students, teachers, eco-club coordinators, environmental NGOs, and education departments'),
  ('101bc93b-cb22-46c1-9138-fbd61be98d08'::uuid, 'Disaster Preparedness Education Platform for Schools',
   'Schools and colleges often lack structured disaster management education in their curriculum. Existing emergency guidelines are not integrated into learning, and digital tools for scenario simulation or virtual drills are scarce.

Students and staff are unaware of region-specific responses, and manual drills are infrequent and poorly coordinated. A digital platform can provide interactive modules, region-specific alerts, virtual drills, gamified learning, emergency contact directories, real-time communication tools, and dashboards for administrators to monitor preparedness.

Features
- Interactive disaster education modules
- Region-specific alerts
- Virtual drills and simulations
- Gamified learning experiences
- Emergency contact directories
- Real-time communication tools during disasters
- Dashboards for tracking preparedness scores and drill participation',
   'K-12 and higher-education students, teachers, administrative staff, schools, local disaster response teams, parents, and disaster management agencies'),
  ('83d22562-d0be-4209-8e1f-bb291ea76065'::uuid, 'Digital Farm Management Portal for Monitoring MRL and AMU in Livestock',
   'Antimicrobials are essential for animal health but improper use can leave residues in food and drive antimicrobial resistance. Farmers, veterinarians, and regulators need a tool to track usage, ensure compliance with maximum residue limits, and protect public health.

The portal will record types, dosages, frequency, and reasons for antimicrobial use, integrate veterinary prescriptions, and alert users to withdrawal periods. Real-time dashboards will visualize trends across species, regions, and time. Blockchain or similar technologies will secure data integrity, and a mobile interface will allow field data entry.

Features
- Centralized record of antimicrobial use
- Integration with veterinary prescriptions
- Withdrawal and MRL compliance alerts
- Real-time dashboards and trend analysis
- Secure data integrity via blockchain
- Mobile data entry for farmers and vets

Why It Matters
- Improves antimicrobial stewardship
- Enhances regulatory enforcement
- Aligns with global AMR mitigation
- Builds consumer trust in livestock products',
   'Farmers, veterinarians, and regulatory agencies'),
  ('7ca8deb4-9b01-44ac-932f-3a52330ff919'::uuid, 'Low-Cost Transport for Farm Produce from Remote Farms to Motorable Roads',
   'This problem statement proposes the design and development of prefabricated modular road panels that use bamboo reinforcement and plastic waste-infused composites to build durable, erosion-resistant roads in remote and hilly areas. Remote and hilly regions face persistent challenges in building and maintaining rural roads due to difficult terrain, high rainfall, and limited access to conventional construction materials. Simultaneously, plastic waste management remains a growing concern in both urban and semi-urban pockets.

Features
- Prefabricated modular road panels
- Bamboo mesh or strips as structural reinforcement
- Processed plastic waste (LDPE, HDPE) incorporated for water resistance and flexibility
- Drainage features, slope adaptation mechanisms, and anti-slip surfacing
- Optional IoT-based monitoring for wear and tear tracking

Expected Outcome
- Prototype modular panel system combining bamboo and recycled plastic
- Deployment guide for constructing 100-200 meter stretches in rural terrain
- Cost-benefit analysis compared to conventional road-building methods
- Environmental impact assessment and scalability roadmap',
   'Rural farmers and local transport operators in remote and hilly regions'),
  ('46360853-9a58-4035-8e46-584d6099478d'::uuid, 'Digital Biosecurity Management Portal for Pig and Poultry Farms',
   'Biosecurity is essential for animal health, especially in pig and poultry sectors where outbreaks like Avian Influenza and African Swine Fever cause major economic and food security losses. Smallholder farmers in resource-limited areas often lack practical, actionable information on protocols, risk assessment, and regulatory compliance.

A user-friendly digital portal is urgently needed to empower farmers to implement, monitor, and sustain robust biosecurity practices.

Features
- Customizable risk assessment tools based on local epidemiology
- Interactive training modules and best practice guidelines for pig and poultry systems
- Compliance tracking aligned with regulatory frameworks for disease-free recognition
- Real-time alerts and monitoring dashboards for outbreaks and breaches
- Multilingual, mobile-first design for remote and rural access
- Data collection and analysis for policy support
- Collaborative networking among farmers, veterinarians, and extension workers

Expected Outcome
- Enhanced farmer awareness and education
- Improved farm-level risk management
- Easy access to customized protocols
- Digital record-keeping and compliance tracking
- Timely alerts and disease notifications
- Healthier livestock and increased productivity
- Empowerment of small and marginal farmers
- Data-driven surveillance for authorities
- Stronger collaboration across the livestock ecosystem
- Improved national preparedness for zoonotic and transboundary diseases',
   'Smallholder pig and poultry farmers, veterinarians, extension workers, and agricultural authorities'),
  ('5e1940d1-13ad-4e7e-a9e2-cf84f07f5938'::uuid, 'Smart Curriculum and Attendance App',
   'Many schools still use manual attendance, wasting class time and creating errors. Students also lack structured guidance during free periods, leading to poor time management.

This app automatically records attendance using QR codes, Bluetooth/Wi-Fi proximity, or face recognition, displays real-time results on a classroom screen, and suggests personalized academic tasks during idle time. It blends the daily schedule with long-term goals, helping students stay on track.

Features
- Automatic attendance capture via QR, Bluetooth/Wi-Fi, or face recognition
- Real-time attendance display on classroom screens
- Personalized task suggestions based on interests, strengths, and career goals
- Daily routine generator that merges class schedule, free time, and long-term objectives
- Minimal infrastructure required, easy for staff and students to use',
   'Students, teachers, college administrators, career counselors, and education departments'),
  ('178192ec-3942-47bc-82eb-87204991f58b'::uuid, 'Image-Based Breed Recognition for Cattle and Buffaloes',
   'Dairy and livestock programs record breeding, health, and nutrition data for animals, but incorrect identification of cattle and buffalo breeds is common. This misclassification undermines research, policy planning, and targeted interventions, especially where diverse local and crossbred breeds exist.

An AI-driven solution will identify an animal’s breed from its image, handling varied backgrounds, lighting, and poses. It will maintain a breed database, provide breed suggestions or confirmations during registration, integrate with existing herd-management platforms for real-time validation, and offer a simple interface for field workers with minimal technical training.

Features
- Breed identification from images
- Support for diverse environmental conditions
- Breed database for common cattle and buffalo breeds and their crosses
- Real-time validation or correction during registration
- Integration with herd-management platforms
- User-friendly interface for field workers',
   'Field workers and livestock program managers'),
  ('aeb7a924-e465-4fd9-8ece-c811bdeaa447'::uuid, 'Image-Based Animal Type Classification for Cattle and Buffaloes',
   'In dairy farming, evaluating the body structure of animals is vital to predict longevity, productivity, and reproductive efficiency. Traditional animal type classification is done by trained personnel through visual inspection and manual measurement, which is prone to human error and subjectivity, leading to inconsistent data.

Automated scoring based on images can ensure standardization, reduce observer bias, and improve reliability for breeding and scientific programs.

Features
- AI-based system that uses images of cattle and buffaloes to evaluate physical traits
- Extraction and quantification of body structure parameters such as body length, height at withers, chest width, and rump angle
- Generation of objective, consistent classification scores
- Structured storage of classification data
- Integration with herd-management platforms for auto-saving records at evaluation time
- User-friendly interface requiring minimal training for field personnel',
   'Dairy farmers and breeding program managers')
) as v(id, title, description, who_faces_it)
where p.id = v.id
  and p.source_type = 'hackathon_public';

update public.problems as p
set who_faces_it = v.who_faces_it
from (values
  ('4ed89ae0-1eba-40ce-854c-dc759e575f02'::uuid, 'Individuals recently released from prison'),
  ('08c76745-2460-4514-bd6d-c6e4e1115af9'::uuid, 'Senior citizens living alone in urban apartments'),
  ('c7ec41dd-f4bb-4c09-aebb-6c92bba212f8'::uuid, 'Migrant construction, garment, and agricultural workers'),
  ('2d85d87a-275b-4eec-a846-6fc712b794ed'::uuid, 'Adolescent girls in rural villages'),
  ('2860e8ce-dc3f-4f59-bc52-0685cf6b01da'::uuid, 'NGOs and corporate CSR teams seeking skilled volunteers'),
  ('5c892b14-bc66-45ca-9d28-5811dc4ebc0c'::uuid, 'Job seekers with disabilities and employers looking for inclusive hiring'),
  ('82a927ab-b2df-4d9d-9aa4-2fefdfacf6cc'::uuid, 'Community health workers and social workers'),
  ('a48dc6b1-1c32-4c66-ab5b-b17163077898'::uuid, 'Children living on streets or in temporary shelters'),
  ('c8ef5ac6-0388-429a-bc9c-00b05626a510'::uuid, 'Survivors of domestic violence who live with an abuser'),
  ('bb228a3b-1a9c-4a6b-8ce9-c0237334f5e8'::uuid, 'Small NGOs that rely on donor funding'),
  ('3008f9b2-6aca-4280-94bb-8efd739fd1fe'::uuid, 'Small shop owners and their inventory managers'),
  ('b1ac2b19-efd1-49b5-b58a-634ccb9fb73c'::uuid, 'Customers who prefer in-store shopping and lack smartphones or app usage'),
  ('5cf6c12c-e337-4aa3-b83f-14412b2c9e59'::uuid, 'Retail chains with multiple outlets'),
  ('2f608c6a-43c4-4087-8250-a6a9853fd19d'::uuid, 'Small retailers and distributors'),
  ('d322b88d-d8db-469b-9701-6fff07f96996'::uuid, 'Retail staff in fast-moving stores and medical shops'),
  ('d9fec4d2-5d30-422a-a1df-ba214bd425d2'::uuid, 'Government officers and beneficiaries of overlapping central and state schemes'),
  ('86c0dbdb-df60-4901-9698-5e3739a129bf'::uuid, 'Small vendors and local contractors'),
  ('cd441c63-46fa-4469-9199-b245871cfa55'::uuid, 'Senior citizens receiving pensions'),
  ('2be2b472-d45e-471d-bcdd-e7b520911105'::uuid, 'Post-matric scholarship recipients, especially students awaiting government funds'),
  ('5cf18438-e6d0-4e34-bde7-f65a5da11128'::uuid, 'Election commission staff and volunteer teams'),
  ('bb16bc14-8527-485c-93de-9be66dd625ce'::uuid, 'Field survey verifiers and government officials managing housing, MNREGS, and welfare schemes'),
  ('aba12bd8-8818-4a4e-901a-ca929c948399'::uuid, 'Retailers using legacy POS systems that lack integrated data'),
  ('2b5ecf4f-d369-41ef-ae78-9c0e013e469f'::uuid, 'Independent shop owners'),
  ('732fd54c-17f8-4f21-b02e-3edf80bb5676'::uuid, 'Small shop owners and their 2-5 staff members'),
  ('cc9baae4-666d-47a6-8ea9-aa6640cf24ec'::uuid, 'Delivery agents and logistics companies operating in dense urban lanes'),
  ('76235cd0-219c-49f7-88e3-2a1a90af4e79'::uuid, 'Truck operators and fleet owners'),
  ('4035ebf9-bae5-43af-976a-f835ff04b5ee'::uuid, 'Logistics operators, pharmaceutical distributors, dairy processors, and vaccine supply chains that rely on continuous temperature monitoring.'),
  ('4b1ab207-7b42-4376-938a-6666cd6b2db5'::uuid, 'Rural residents and small local sellers'),
  ('ce93382d-fd04-4d6d-bdf2-0f63874a250a'::uuid, 'E-commerce sellers and buyers'),
  ('67b79fe8-11d3-4911-a10b-86510343b151'::uuid, 'Small transport fleet owners and their logistics teams'),
  ('20ecec9a-a9a9-4198-b421-a0de03911534'::uuid, 'Quick commerce and D2C brands seeking micro-warehouse locations in residential clusters'),
  ('e73aa5d2-a8ea-4d8f-a1cc-631332d9b387'::uuid, 'Distribution hub operators and their logistics managers'),
  ('45ffdd62-d5b6-4065-9320-cfbf60effb4c'::uuid, 'Citizens seeking public records or freedom-of-information information'),
  ('2cc4b5bc-a401-4696-afc8-f293a1898bc1'::uuid, 'Warehouse staff and supervisors in industrial storage facilities'),
  ('b64c78d6-140d-4fa0-9d3f-de5fe1aee662'::uuid, 'Truck drivers and fleet owners who lack real-time backload matching solutions'),
  ('021debf7-eb30-46a2-a92a-657821f77616'::uuid, 'Independent retailers in smaller cities'),
  ('3f5b99d4-b11f-4354-8f5f-be487e2a6118'::uuid, 'Nearby small store owners who want to pool purchases for better wholesale prices'),
  ('4d75bf78-aef2-4b23-991c-35cd0c482e50'::uuid, 'Applicants seeking income, residence, or social-category certificates'),
  ('e49d91cc-e9b3-4796-b2f8-eac875ab7a3d'::uuid, 'Residents of the local municipality'),
  ('a4b57e27-bd62-4d27-861c-5496ff18d5ba'::uuid, 'District officials and community members lack accessible digital records of assembly meetings, hindering compliance and accountability.'),
  ('352ec305-e861-4272-802a-b285d52cee87'::uuid, 'Small neighborhood grocery owners and their staff'),
  ('ef90fd41-56c1-45d9-a2a0-17c7859ae74a'::uuid, 'Victims of digital payment scams, their banks, payment apps, and law enforcement agencies'),
  ('b73c7d7b-cff6-4ea1-a0a6-e8aa21971a56'::uuid, 'Customers and merchants'),
  ('38434d62-0698-40a2-9a24-4cbaa2f0461c'::uuid, 'Farmers who rely on outdated wholesale market price information'),
  ('b2ada4d9-3bdc-470e-8c0c-ba00f710be2a'::uuid, 'Hearing-impaired students'),
  ('327e300d-91e5-4e9d-8d40-0692aae28842'::uuid, 'Small and mid-sized factory owners, managers, and operations staff'),
  ('c44b8e97-2bf3-43f9-8900-4f531139feba'::uuid, 'Urban lake management authorities and local environmental agencies'),
  ('5d884088-b362-4035-845f-46163060b8c7'::uuid, 'Hostel staff, temple committees, canteen managers, and biogas plant operators'),
  ('096de8a4-9a50-4b49-939a-7a3d871c7947'::uuid, 'Residents in dense neighborhoods near construction sites'),
  ('8b43f729-80a2-48f6-8ece-f3517ae006e8'::uuid, 'Household residents and small shop owners in local communities'),
  ('69eab3e7-8344-4b37-bf94-60d596489381'::uuid, 'Small textile and dyeing units in industrial clusters'),
  ('72e1fe07-a335-4d0e-a388-7cf3b482d84f'::uuid, 'Stroke patients and their families'),
  ('ee8039d6-eec6-4b2f-9d76-4b0665d46065'::uuid, 'Hospital staff and emergency responders in regional medical centers'),
  ('67ac43c8-1c7d-454e-8136-91bd4c4697e8'::uuid, 'Members of small-scale farmer cooperatives'),
  ('dc7bdf77-4ab5-4b11-b636-2d43778122d1'::uuid, 'Early childhood educators and parents in low-resource settings'),
  ('bbfa3a79-a4e4-4110-9288-0a3f46cbc26a'::uuid, 'Community savings group members and coordinators'),
  ('213bcb27-f15a-403b-888c-004d48b994e6'::uuid, 'First-generation college students and their families with limited digital literacy'),
  ('3125e28d-cd3c-4dca-ba6e-9efc10252c56'::uuid, 'Students and instructors at vocational training institutes'),
  ('7cfe87e7-b003-4685-be1c-bb24e5f4a3c2'::uuid, 'Patients and their families'),
  ('1fdf3d06-0969-4b29-8af1-7ccd9e979380'::uuid, 'College counseling centers and their staff who must triage increasing student stress, sleep issues, and anxiety with limited resources.'),
  ('0efc7d9f-87fa-463f-a4c3-2ba21cff3591'::uuid, 'Rural diabetic patients who attend screening camps and lack proper follow-up documentation'),
  ('b4720646-1876-4d2c-9d26-4b3849fa9dda'::uuid, 'Ambulance personnel and hospital emergency teams'),
  ('0b4215f6-3f41-47f7-a4fe-01d425dd0789'::uuid, 'Pregnant women who move between districts or states and the frontline health workers caring for them'),
  ('5e331ce2-63a2-42d9-adcb-571debeb8bd2'::uuid, 'Patients undergoing TB treatment and their supervising health workers'),
  ('62b7008b-c87c-49c5-8272-c640eee5e857'::uuid, 'Patients and caregivers at district hospitals experience long, unpredictable waiting times.'),
  ('a0726ff7-43db-4704-953f-ad96eace022a'::uuid, 'Patients and primary health centre staff who lack real-time visibility of medicine stock levels'),
  ('825c6457-c1c5-4271-94d7-fcf710277bed'::uuid, 'Daily wage earners and informal workers who receive irregular cash payments'),
  ('87338c64-6dae-4ab0-aab9-f6f696c76dee'::uuid, 'Middle-income families with school-age children'),
  ('c51e3587-63fc-473a-98f0-15baec4ad4f0'::uuid, 'Families with low financial literacy who struggle to understand insurance forms and policy terms'),
  ('d416302d-7919-4d88-beb0-c1ce6544f40a'::uuid, 'Sugarcane farmers and transporters, including drivers and procurement teams, experience long, uncertain waits for mill pickup'),
  ('6dd04b43-d18b-44aa-9938-2b1e5e01e8ae'::uuid, 'Perishable produce growers'),
  ('93588518-7c7d-4196-abed-ac72f9e726c9'::uuid, 'Small dairy farmers and field veterinarians who manage scattered livestock across villages'),
  ('5da2b877-04ed-40a9-9e15-b7cc11b030dd'::uuid, 'Smallholder farmers who rely on local dialects for weather information'),
  ('373da28b-3b14-4ab6-bdf7-9098d3404d19'::uuid, 'Polytechnic and diploma students, along with their institutions'' placement cells, struggle to identify employer-expected practical skills.'),
  ('e805d106-034b-4782-b23c-ed20796d6886'::uuid, 'Parents who use low-end Android phones'),
  ('d0bb08c1-3e5f-4150-bb5d-2e59eb43237b'::uuid, 'Students in small towns using mobile data for online mock tests'),
  ('66ef9d5e-50b3-4ba1-a3a8-930338b4b94e'::uuid, 'College students seeking internships'),
  ('5d086ebd-eaa8-4ff4-a29c-e361985f4898'::uuid, 'Tenant farmers who cultivate land without formal ownership documents'),
  ('f12bb2d0-c27a-4ff7-a1df-78d347fa4a74'::uuid, 'Farmers in low-network rural areas'),
  ('05ec327a-e8c4-4454-bc51-a4fb8fdd9982'::uuid, 'Farmers who rely on community or leased irrigation pumps'),
  ('c5168128-2751-4cb2-bcd5-c5c7c45dd857'::uuid, 'Smallholder farmers who rely on paper soil test reports'),
  ('df90e122-ba26-447d-bd2a-b3a1782291fa'::uuid, 'Electric vehicle drivers who rely on public charging stations'),
  ('11a6b7a0-f93d-47a1-b853-627c8ba4571b'::uuid, 'Micro sellers and small businesses that rely on accountants, memory, or spreadsheet reminders'),
  ('42aa5053-ca46-4699-9907-320fc5e4967c'::uuid, 'Apartment complex owners, hospital administrators, and commercial building managers'),
  ('fc2109b0-44cd-4148-8bf6-ec8d8cb96098'::uuid, 'Small residential solar owners'),
  ('ca77a252-386d-4d6c-85c4-75031bc108b3'::uuid, 'Apartment associations and municipal waste management teams'),
  ('3a121feb-b484-4d6c-93d0-266d73a8fe48'::uuid, 'Rural students preparing for school-leaving and entrance exams without reliable after-class teacher support'),
  ('6748ceef-da58-4c53-9149-be73539bd7f3'::uuid, 'Migrant workers who rent housing and need to prove their rent payment history'),
  ('8c0429bf-f0ce-4346-a89f-d90da958c412'::uuid, 'Gig workers and first-time borrowers seeking loans'),
  ('01caa63f-7cc5-4e8f-b018-82aa8c24d739'::uuid, 'Schools and parents of students who ride the bus')
) as v(id, who_faces_it)
where p.id = v.id
  and (p.who_faces_it is null or btrim(p.who_faces_it) = '');

delete from public.problem_career_tracks
where problem_id in (
  '910df174-2955-489a-9f56-0f4621803476',
  'a3fbd544-23be-4046-8db3-7e89c1bf7326',
  '76467140-48ab-4431-9130-15e6e356bbdc',
  'c71b72a7-fe3f-4af1-8231-97f730273fbe',
  'd4a8e20b-6f11-4070-9060-b0cbebb29683',
  '403fc471-839d-45e3-bfd7-586b391b6c80',
  'af5785ce-8cf2-44c5-ae67-5c42e467a47e',
  'ded3abf8-4501-4168-993f-a48c70055051',
  '51c4cf7f-f435-418c-9172-12d977df4130',
  'dc15e310-c75b-41d8-b6fb-2f37a4260415',
  '539d14c1-7fb3-4d1c-a1e1-746f911a80e5',
  'dcc14758-f7f2-4347-b2f9-c595c73f86a5',
  'd4871e59-2133-4317-8ba9-bb4e24468cb6',
  'f6dfb456-174d-4201-8e1e-9a28da7213ad',
  '33577b03-6f62-41a4-a201-33d938a8615f',
  'f524957a-0c06-42b5-b471-5ac3b886573a',
  '6f9921c9-3ec6-450d-b146-69c2fd179b7b',
  'b305eb60-e2b9-43a0-bd95-975547b89711',
  '4e22a40d-e350-48bd-9aac-39a07ea320cb',
  'c13a091f-b981-495b-a451-fabe64c9c2e1',
  'b0500b8a-4a5a-4eb7-890e-6973ee062249',
  'f6a37c8a-7d59-4260-87e3-818bafbd2dc3',
  '9352d587-7252-4a5e-bce1-323129b0247f',
  '566788af-2ac2-47cf-bb78-d2f10a681bb5',
  '688d223c-9e44-4d2b-8034-d87036e5a47c',
  'f5955566-beb2-49dd-9f72-96faa622c0d3',
  'aecc22b0-d9eb-41e3-aee8-b6241caf33d6',
  '5fd3cd64-9177-4551-b24b-d89b84fc1aa0',
  '75fef220-f856-44c1-bfae-46c25dfcdcca',
  '5a32fd5e-20f3-4741-8f04-ecd4dc47a574',
  'ec72e5dc-b18c-4913-9786-763fc198f784',
  '06abc619-cb25-4320-a636-34658f55e5b1',
  'ddf1d46a-667a-45ce-a657-bc37e8e909a7',
  '101bc93b-cb22-46c1-9138-fbd61be98d08',
  '83d22562-d0be-4209-8e1f-bb291ea76065',
  '7ca8deb4-9b01-44ac-932f-3a52330ff919',
  '46360853-9a58-4035-8e46-584d6099478d',
  '5e1940d1-13ad-4e7e-a9e2-cf84f07f5938',
  '178192ec-3942-47bc-82eb-87204991f58b',
  'aeb7a924-e465-4fd9-8ece-c811bdeaa447'
);

insert into public.problem_career_tracks (problem_id, track)
values
  ('910df174-2955-489a-9f56-0f4621803476'::uuid, 'project_based'),
  ('910df174-2955-489a-9f56-0f4621803476'::uuid, 'data_engineering'),
  ('a3fbd544-23be-4046-8db3-7e89c1bf7326'::uuid, 'project_based'),
  ('a3fbd544-23be-4046-8db3-7e89c1bf7326'::uuid, 'mern'),
  ('a3fbd544-23be-4046-8db3-7e89c1bf7326'::uuid, 'data_science'),
  ('76467140-48ab-4431-9130-15e6e356bbdc'::uuid, 'project_based'),
  ('76467140-48ab-4431-9130-15e6e356bbdc'::uuid, 'data_engineering'),
  ('c71b72a7-fe3f-4af1-8231-97f730273fbe'::uuid, 'project_based'),
  ('c71b72a7-fe3f-4af1-8231-97f730273fbe'::uuid, 'data_engineering'),
  ('c71b72a7-fe3f-4af1-8231-97f730273fbe'::uuid, 'data_science'),
  ('d4a8e20b-6f11-4070-9060-b0cbebb29683'::uuid, 'project_based'),
  ('d4a8e20b-6f11-4070-9060-b0cbebb29683'::uuid, 'data_engineering'),
  ('d4a8e20b-6f11-4070-9060-b0cbebb29683'::uuid, 'data_analysis'),
  ('403fc471-839d-45e3-bfd7-586b391b6c80'::uuid, 'project_based'),
  ('403fc471-839d-45e3-bfd7-586b391b6c80'::uuid, 'data_analysis'),
  ('af5785ce-8cf2-44c5-ae67-5c42e467a47e'::uuid, 'project_based'),
  ('af5785ce-8cf2-44c5-ae67-5c42e467a47e'::uuid, 'data_science'),
  ('ded3abf8-4501-4168-993f-a48c70055051'::uuid, 'project_based'),
  ('ded3abf8-4501-4168-993f-a48c70055051'::uuid, 'data_engineering'),
  ('ded3abf8-4501-4168-993f-a48c70055051'::uuid, 'data_analysis'),
  ('51c4cf7f-f435-418c-9172-12d977df4130'::uuid, 'project_based'),
  ('51c4cf7f-f435-418c-9172-12d977df4130'::uuid, 'data_science'),
  ('51c4cf7f-f435-418c-9172-12d977df4130'::uuid, 'data_engineering'),
  ('dc15e310-c75b-41d8-b6fb-2f37a4260415'::uuid, 'project_based'),
  ('dc15e310-c75b-41d8-b6fb-2f37a4260415'::uuid, 'data_science'),
  ('dc15e310-c75b-41d8-b6fb-2f37a4260415'::uuid, 'data_engineering'),
  ('539d14c1-7fb3-4d1c-a1e1-746f911a80e5'::uuid, 'project_based'),
  ('539d14c1-7fb3-4d1c-a1e1-746f911a80e5'::uuid, 'data_engineering'),
  ('dcc14758-f7f2-4347-b2f9-c595c73f86a5'::uuid, 'project_based'),
  ('dcc14758-f7f2-4347-b2f9-c595c73f86a5'::uuid, 'data_engineering'),
  ('d4871e59-2133-4317-8ba9-bb4e24468cb6'::uuid, 'project_based'),
  ('d4871e59-2133-4317-8ba9-bb4e24468cb6'::uuid, 'data_science'),
  ('d4871e59-2133-4317-8ba9-bb4e24468cb6'::uuid, 'data_engineering'),
  ('f6dfb456-174d-4201-8e1e-9a28da7213ad'::uuid, 'project_based'),
  ('f6dfb456-174d-4201-8e1e-9a28da7213ad'::uuid, 'data_engineering'),
  ('f6dfb456-174d-4201-8e1e-9a28da7213ad'::uuid, 'coding_practice'),
  ('33577b03-6f62-41a4-a201-33d938a8615f'::uuid, 'project_based'),
  ('33577b03-6f62-41a4-a201-33d938a8615f'::uuid, 'data_engineering'),
  ('33577b03-6f62-41a4-a201-33d938a8615f'::uuid, 'data_analysis'),
  ('f524957a-0c06-42b5-b471-5ac3b886573a'::uuid, 'project_based'),
  ('f524957a-0c06-42b5-b471-5ac3b886573a'::uuid, 'data_engineering'),
  ('f524957a-0c06-42b5-b471-5ac3b886573a'::uuid, 'data_science'),
  ('6f9921c9-3ec6-450d-b146-69c2fd179b7b'::uuid, 'project_based'),
  ('6f9921c9-3ec6-450d-b146-69c2fd179b7b'::uuid, 'data_engineering'),
  ('6f9921c9-3ec6-450d-b146-69c2fd179b7b'::uuid, 'data_analysis'),
  ('b305eb60-e2b9-43a0-bd95-975547b89711'::uuid, 'project_based'),
  ('b305eb60-e2b9-43a0-bd95-975547b89711'::uuid, 'data_science'),
  ('b305eb60-e2b9-43a0-bd95-975547b89711'::uuid, 'data_engineering'),
  ('4e22a40d-e350-48bd-9aac-39a07ea320cb'::uuid, 'project_based'),
  ('4e22a40d-e350-48bd-9aac-39a07ea320cb'::uuid, 'data_engineering'),
  ('4e22a40d-e350-48bd-9aac-39a07ea320cb'::uuid, 'data_analysis'),
  ('c13a091f-b981-495b-a451-fabe64c9c2e1'::uuid, 'project_based'),
  ('c13a091f-b981-495b-a451-fabe64c9c2e1'::uuid, 'data_science'),
  ('c13a091f-b981-495b-a451-fabe64c9c2e1'::uuid, 'data_engineering'),
  ('b0500b8a-4a5a-4eb7-890e-6973ee062249'::uuid, 'project_based'),
  ('b0500b8a-4a5a-4eb7-890e-6973ee062249'::uuid, 'data_science'),
  ('b0500b8a-4a5a-4eb7-890e-6973ee062249'::uuid, 'data_engineering'),
  ('f6a37c8a-7d59-4260-87e3-818bafbd2dc3'::uuid, 'project_based'),
  ('f6a37c8a-7d59-4260-87e3-818bafbd2dc3'::uuid, 'data_engineering'),
  ('f6a37c8a-7d59-4260-87e3-818bafbd2dc3'::uuid, 'data_analysis'),
  ('9352d587-7252-4a5e-bce1-323129b0247f'::uuid, 'project_based'),
  ('9352d587-7252-4a5e-bce1-323129b0247f'::uuid, 'data_engineering'),
  ('9352d587-7252-4a5e-bce1-323129b0247f'::uuid, 'data_analysis'),
  ('566788af-2ac2-47cf-bb78-d2f10a681bb5'::uuid, 'project_based'),
  ('566788af-2ac2-47cf-bb78-d2f10a681bb5'::uuid, 'data_engineering'),
  ('566788af-2ac2-47cf-bb78-d2f10a681bb5'::uuid, 'data_science'),
  ('688d223c-9e44-4d2b-8034-d87036e5a47c'::uuid, 'project_based'),
  ('688d223c-9e44-4d2b-8034-d87036e5a47c'::uuid, 'data_engineering'),
  ('688d223c-9e44-4d2b-8034-d87036e5a47c'::uuid, 'data_science'),
  ('f5955566-beb2-49dd-9f72-96faa622c0d3'::uuid, 'project_based'),
  ('f5955566-beb2-49dd-9f72-96faa622c0d3'::uuid, 'data_science'),
  ('aecc22b0-d9eb-41e3-aee8-b6241caf33d6'::uuid, 'project_based'),
  ('aecc22b0-d9eb-41e3-aee8-b6241caf33d6'::uuid, 'mern'),
  ('aecc22b0-d9eb-41e3-aee8-b6241caf33d6'::uuid, 'data_analysis'),
  ('5fd3cd64-9177-4551-b24b-d89b84fc1aa0'::uuid, 'project_based'),
  ('5fd3cd64-9177-4551-b24b-d89b84fc1aa0'::uuid, 'data_engineering'),
  ('75fef220-f856-44c1-bfae-46c25dfcdcca'::uuid, 'project_based'),
  ('75fef220-f856-44c1-bfae-46c25dfcdcca'::uuid, 'data_science'),
  ('5a32fd5e-20f3-4741-8f04-ecd4dc47a574'::uuid, 'project_based'),
  ('5a32fd5e-20f3-4741-8f04-ecd4dc47a574'::uuid, 'mern'),
  ('5a32fd5e-20f3-4741-8f04-ecd4dc47a574'::uuid, 'data_analysis'),
  ('ec72e5dc-b18c-4913-9786-763fc198f784'::uuid, 'project_based'),
  ('ec72e5dc-b18c-4913-9786-763fc198f784'::uuid, 'data_science'),
  ('06abc619-cb25-4320-a636-34658f55e5b1'::uuid, 'project_based'),
  ('06abc619-cb25-4320-a636-34658f55e5b1'::uuid, 'data_engineering'),
  ('06abc619-cb25-4320-a636-34658f55e5b1'::uuid, 'data_science'),
  ('ddf1d46a-667a-45ce-a657-bc37e8e909a7'::uuid, 'project_based'),
  ('ddf1d46a-667a-45ce-a657-bc37e8e909a7'::uuid, 'mern'),
  ('ddf1d46a-667a-45ce-a657-bc37e8e909a7'::uuid, 'data_analysis'),
  ('101bc93b-cb22-46c1-9138-fbd61be98d08'::uuid, 'project_based'),
  ('101bc93b-cb22-46c1-9138-fbd61be98d08'::uuid, 'data_engineering'),
  ('101bc93b-cb22-46c1-9138-fbd61be98d08'::uuid, 'coding_practice'),
  ('83d22562-d0be-4209-8e1f-bb291ea76065'::uuid, 'project_based'),
  ('83d22562-d0be-4209-8e1f-bb291ea76065'::uuid, 'mern'),
  ('83d22562-d0be-4209-8e1f-bb291ea76065'::uuid, 'data_analysis'),
  ('7ca8deb4-9b01-44ac-932f-3a52330ff919'::uuid, 'project_based'),
  ('7ca8deb4-9b01-44ac-932f-3a52330ff919'::uuid, 'data_engineering'),
  ('46360853-9a58-4035-8e46-584d6099478d'::uuid, 'project_based'),
  ('46360853-9a58-4035-8e46-584d6099478d'::uuid, 'data_engineering'),
  ('46360853-9a58-4035-8e46-584d6099478d'::uuid, 'data_analysis'),
  ('5e1940d1-13ad-4e7e-a9e2-cf84f07f5938'::uuid, 'project_based'),
  ('5e1940d1-13ad-4e7e-a9e2-cf84f07f5938'::uuid, 'data_engineering'),
  ('178192ec-3942-47bc-82eb-87204991f58b'::uuid, 'project_based'),
  ('178192ec-3942-47bc-82eb-87204991f58b'::uuid, 'data_science'),
  ('178192ec-3942-47bc-82eb-87204991f58b'::uuid, 'coding_practice'),
  ('aeb7a924-e465-4fd9-8ece-c811bdeaa447'::uuid, 'project_based'),
  ('aeb7a924-e465-4fd9-8ece-c811bdeaa447'::uuid, 'data_science'),
  ('aeb7a924-e465-4fd9-8ece-c811bdeaa447'::uuid, 'data_engineering');

commit;
