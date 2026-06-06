const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../config.env') });

const PracticeInterview = require('../src/modules/practice/practiceInterviewModel');

const data = [
  {
    role: 'React Frontend Developer',
    title: 'React Frontend Developer Practice',
    description: 'Master core React concepts: components, hooks, state management, rendering lifecycle, performance tuning, and React Router.',
    questions: [
      { questionText: 'Explain the difference between functional components with hooks and class components in React.', type: 'technical', difficulty: 'easy', expectedTopics: ['Hooks', 'Class components', 'State', 'Lifecycle methods'] },
      { questionText: 'What is the Virtual DOM and how does React use it to optimize rendering performance?', type: 'technical', difficulty: 'easy', expectedTopics: ['Virtual DOM', 'Reconciliation', 'Diffing algorithm'] },
      { questionText: 'Describe how the `useEffect` hook works. When does it run and how do you handle cleanups?', type: 'technical', difficulty: 'medium', expectedTopics: ['useEffect', 'Dependency array', 'Cleanup function', 'Lifecycle'] },
      { questionText: 'How do you share state across non-adjacent components in a React application? Compare Context API and Redux.', type: 'technical', difficulty: 'medium', expectedTopics: ['Context API', 'Redux', 'Prop drilling', 'Global state management'] },
      { questionText: 'What is the purpose of React keys in lists, and what happens if you use the array index as a key?', type: 'technical', difficulty: 'easy', expectedTopics: ['Keys', 'Reconciliation', 'Array index', 'List rendering'] },
      { questionText: 'Explain the concept of Pure Components and React.memo. How do they prevent unnecessary re-renders?', type: 'technical', difficulty: 'medium', expectedTopics: ['React.memo', 'PureComponent', 'Shallow comparison', 'Re-rendering'] },
      { questionText: 'How do the hooks `useMemo` and `useCallback` work? Provide use cases for both.', type: 'technical', difficulty: 'medium', expectedTopics: ['useMemo', 'useCallback', 'Memoization', 'Referential equality'] },
      { questionText: 'Describe React Router and how it handles client-side routing. What are dynamic routes?', type: 'technical', difficulty: 'easy', expectedTopics: ['React Router', 'Client-side routing', 'Dynamic routing', 'BrowserRouter'] },
      { questionText: 'Explain the difference between controlled and uncontrolled components in React forms.', type: 'technical', difficulty: 'easy', expectedTopics: ['Controlled components', 'Uncontrolled components', 'useRef', 'useState'] },
      { questionText: 'What are React Portals, and in what scenarios would you use them?', type: 'technical', difficulty: 'medium', expectedTopics: ['Portals', 'DOM hierarchy', 'Modals', 'Z-index'] },
      { questionText: 'How do you handle error boundaries in React to prevent the entire component tree from crashing?', type: 'technical', difficulty: 'hard', expectedTopics: ['Error Boundaries', 'componentDidCatch', 'getDerivedStateFromError'] },
      { questionText: 'Describe code splitting in React. How do `React.lazy` and `Suspense` help implement it?', type: 'technical', difficulty: 'medium', expectedTopics: ['Code splitting', 'React.lazy', 'Suspense', 'Dynamic imports'] },
      { questionText: 'Tell me about a time when you had to debug a slow React application. How did you identify and resolve the performance bottleneck?', type: 'behavioral', difficulty: 'medium', expectedTopics: ['Debugging', 'React DevTools', 'Profiler', 'Performance bottleneck'] }
    ]
  },
  {
    role: 'Angular Frontend Developer',
    title: 'Angular Frontend Developer Practice',
    description: 'Learn structural Angular architecture: modules, dependency injection, RxJS streams, reactive forms, and change detection.',
    questions: [
      { questionText: 'Explain the architectural differences between Angular modules (NgModule) and standalone components.', type: 'technical', difficulty: 'medium', expectedTopics: ['NgModule', 'Standalone components', 'Angular architecture'] },
      { questionText: 'How does Dependency Injection work in Angular? What is the difference between root providers and component-level providers?', type: 'technical', difficulty: 'medium', expectedTopics: ['Dependency Injection', 'Providers', 'Hierarchical DI', '@Injectable'] },
      { questionText: 'What are RxJS Observables and how do they differ from Promises in Angular services?', type: 'technical', difficulty: 'easy', expectedTopics: ['RxJS', 'Observables', 'Promises', 'Streams'] },
      { questionText: 'Explain Angular change detection strategies. What is the difference between Default and OnPush change detection?', type: 'technical', difficulty: 'hard', expectedTopics: ['Change detection', 'OnPush', 'Zone.js', 'Immutable data'] },
      { questionText: 'Describe how you would implement lazy loading for Angular routes to improve initial load performance.', type: 'technical', difficulty: 'easy', expectedTopics: ['Lazy loading', 'Routing', 'loadChildren', 'Performance optimization'] },
      { questionText: 'What is the async pipe in Angular and what are the benefits of using it in templates?', type: 'technical', difficulty: 'easy', expectedTopics: ['Async pipe', 'RxJS', 'Subscriptions', 'Memory leaks'] },
      { questionText: 'Compare Template-driven forms and Reactive forms in Angular. When would you prefer one over the other?', type: 'technical', difficulty: 'easy', expectedTopics: ['Template-driven forms', 'Reactive forms', 'FormBuilder', 'Validation'] },
      { questionText: 'What are route guards in Angular? Describe the differences between CanActivate, CanActivateChild, and CanDeactivate.', type: 'technical', difficulty: 'medium', expectedTopics: ['Route guards', 'CanActivate', 'CanDeactivate', 'Navigation'] },
      { questionText: 'Explain the lifecycle hooks in Angular. What is the execution order of ngOnInit, ngOnChanges, and ngAfterViewInit?', type: 'technical', difficulty: 'medium', expectedTopics: ['Lifecycle hooks', 'ngOnInit', 'ngOnChanges', 'ngAfterViewInit'] },
      { questionText: 'Describe Angular Directives. What is the difference between component, structural, and attribute directives?', type: 'technical', difficulty: 'easy', expectedTopics: ['Directives', 'Structural directives', 'Attribute directives', 'ngStyle', 'ngIf'] },
      { questionText: 'How do you handle state management in large-scale Angular applications? Have you used NgRx or other state stores?', type: 'technical', difficulty: 'medium', expectedTopics: ['NgRx', 'State management', 'Actions', 'Reducers', 'Selectors'] },
      { questionText: 'Explain how to handle HTTP requests in Angular using HttpClient. How do interceptors work?', type: 'technical', difficulty: 'medium', expectedTopics: ['HttpClient', 'Interceptors', 'HTTP headers', 'Error handling'] },
      { questionText: 'Describe a challenging bug you faced in an Angular project involving memory leaks or RxJS subscriptions. How did you resolve it?', type: 'behavioral', difficulty: 'medium', expectedTopics: ['RxJS', 'Memory leak', 'takeUntil', 'Subscription management'] }
    ]
  },
  {
    role: 'Java Backend Developer',
    title: 'Java Backend Developer Practice',
    description: 'Deep dive into core Java concepts, multithreading, Spring Boot frameworks, JPA/Hibernate, and microservice architectures.',
    questions: [
      { questionText: 'Explain the main differences between Abstract Classes and Interfaces in Java. When would you use which?', type: 'technical', difficulty: 'easy', expectedTopics: ['Abstract classes', 'Interfaces', 'Polymorphism', 'Multiple inheritance'] },
      { questionText: 'How does garbage collection work in Java? Describe the difference between Young, Old, and Permanent/Metaspace generations.', type: 'technical', difficulty: 'hard', expectedTopics: ['Garbage Collection', 'JVM memory', 'Metaspace', 'Mark and sweep'] },
      { questionText: 'What is the difference between `==` and the `.equals()` method when comparing objects in Java?', type: 'technical', difficulty: 'easy', expectedTopics: ['Object comparison', 'equals() method', 'hashCode()', 'Reference equality'] },
      { questionText: 'Explain multithreading in Java. What are the differences between creating a thread using the Runnable interface versus extending the Thread class?', type: 'technical', difficulty: 'easy', expectedTopics: ['Multithreading', 'Runnable', 'Thread class', 'Concurrency'] },
      { questionText: 'How does Spring Dependency Injection work? Explain the difference between constructor injection and setter/field injection.', type: 'technical', difficulty: 'medium', expectedTopics: ['Spring Boot', 'Dependency Injection', 'Constructor injection', 'Autowired'] },
      { questionText: 'What is the purpose of Spring Boot @RestController, and how does it differ from a standard @Controller?', type: 'technical', difficulty: 'easy', expectedTopics: ['Spring MVC', '@RestController', '@Controller', '@ResponseBody'] },
      { questionText: 'Explain JPA and Hibernate. What is the N+1 select problem and how do you resolve it?', type: 'technical', difficulty: 'medium', expectedTopics: ['JPA', 'Hibernate', 'N+1 problem', 'Join fetch', 'Entity graphs'] },
      { questionText: 'What is the Spring Boot starter dependency? How does auto-configuration work behind the scenes in Spring Boot?', type: 'technical', difficulty: 'medium', expectedTopics: ['Spring Boot starters', 'Auto-configuration', '@EnableAutoConfiguration'] },
      { questionText: 'Describe the Java Collections Framework. What are the performance characteristics of ArrayList versus LinkedList?', type: 'technical', difficulty: 'easy', expectedTopics: ['Java Collections', 'ArrayList', 'LinkedList', 'Big O complexity'] },
      { questionText: 'How does Java handle concurrency with utility classes like ConcurrentHashMap and ExecutorService?', type: 'technical', difficulty: 'medium', expectedTopics: ['ConcurrentHashMap', 'ExecutorService', 'Thread safety', 'Locks'] },
      { questionText: 'Describe how you would design and secure a RESTful API in Spring Boot using Spring Security and JWT.', type: 'technical', difficulty: 'medium', expectedTopics: ['Spring Security', 'JWT', 'Authentication', 'Authorization'] },
      { questionText: 'What are Spring Boot microservices, and how do service discovery (like Eureka) and API gateways function in them?', type: 'technical', difficulty: 'medium', expectedTopics: ['Microservices', 'Service discovery', 'Eureka', 'API Gateway'] },
      { questionText: 'Describe a situation where a database transaction failed in production. How did you debug transaction propagation in Spring Boot?', type: 'behavioral', difficulty: 'hard', expectedTopics: ['Transactions', '@Transactional', 'Propagation', 'Rollbacks'] }
    ]
  },
  {
    role: 'AWS Cloud Architect',
    title: 'AWS Cloud Architect Practice',
    description: 'Validate your cloud design capability: VPC networking, IAM security, compute & serverless architecture, database design, and resilient systems.',
    questions: [
      { questionText: 'How would you design a secure, highly available VPC from scratch? What components would you include?', type: 'technical', difficulty: 'medium', expectedTopics: ['VPC', 'Subnets', 'NAT Gateway', 'Internet Gateway', 'Route tables'] },
      { questionText: 'Explain the difference between IAM Roles and IAM Users. In what scenarios would you use IAM Roles?', type: 'technical', difficulty: 'easy', expectedTopics: ['IAM Roles', 'IAM Users', 'AWS credentials', 'Security policies'] },
      { questionText: 'Describe the trade-offs between hosting an application on Amazon EC2, Amazon ECS (Fargate), and AWS Lambda.', type: 'technical', difficulty: 'medium', expectedTopics: ['EC2', 'ECS Fargate', 'AWS Lambda', 'Serverless vs Container'] },
      { questionText: 'What are S3 storage classes, and how would you configure lifecycle policies to optimize storage costs?', type: 'technical', difficulty: 'easy', expectedTopics: ['S3 storage classes', 'Standard', 'Infrequent Access', 'Glacier', 'Lifecycle policies'] },
      { questionText: 'Compare Amazon RDS, DynamoDB, and Aurora. In what scenarios would you use a NoSQL database like DynamoDB over RDS?', type: 'technical', difficulty: 'medium', expectedTopics: ['RDS', 'DynamoDB', 'Amazon Aurora', 'NoSQL vs SQL'] },
      { questionText: 'Explain how an Application Load Balancer (ALB) works and how it differs from a Network Load Balancer (NLB).', type: 'technical', difficulty: 'medium', expectedTopics: ['ALB', 'NLB', 'OSI layers', 'Routing algorithms'] },
      { questionText: 'What is Infrastructure as Code (IaC)? Compare AWS CloudFormation and Terraform in a multi-region deployment.', type: 'technical', difficulty: 'medium', expectedTopics: ['IaC', 'Terraform', 'CloudFormation', 'State management'] },
      { questionText: 'How does AWS Shield and AWS WAF protect web applications against DDoS and OWASP Top 10 vulnerabilities?', type: 'technical', difficulty: 'medium', expectedTopics: ['AWS WAF', 'AWS Shield', 'DDoS protection', 'OWASP Top 10'] },
      { questionText: 'Describe how you would design a disaster recovery strategy. What are RTO and RPO, and how do you achieve Active-Active multi-region replication?', type: 'technical', difficulty: 'hard', expectedTopics: ['Disaster Recovery', 'RTO', 'RPO', 'Multi-region replication'] },
      { questionText: 'Explain AWS Auto Scaling. How do target tracking scaling policies differ from step scaling policies?', type: 'technical', difficulty: 'easy', expectedTopics: ['Auto Scaling', 'Scaling policies', 'CloudWatch alarms'] },
      { questionText: 'What is AWS CloudFront and how does edge caching improve application latency? How do you handle cache invalidation?', type: 'technical', difficulty: 'easy', expectedTopics: ['CloudFront', 'Edge locations', 'Caching', 'Invalidations'] },
      { questionText: 'Explain the concept of Serverless Architecture. How do API Gateway, Lambda, and DynamoDB integrate together securely?', type: 'technical', difficulty: 'medium', expectedTopics: ['Serverless', 'API Gateway', 'AWS Lambda', 'DynamoDB'] },
      { questionText: 'Describe a project where you successfully migrated an on-premise application to AWS. What architectural modifications did you make to utilize cloud-native benefits?', type: 'behavioral', difficulty: 'hard', expectedTopics: ['Migration', 'Cloud-native architecture', 'Re-architecting', 'Cost saving'] }
    ]
  },
  {
    role: 'Node.js Backend Developer',
    title: 'Node.js Backend Developer Practice',
    description: 'Learn asynchronous programming in Node.js: event loop mechanics, streams, middleware, JWT auth, and process clustering.',
    questions: [
      { questionText: 'Explain how the Event Loop works in Node.js. What are the different phases (timers, poll, check, etc.)?', type: 'technical', difficulty: 'hard', expectedTopics: ['Event Loop', 'libuv', 'Microtasks', 'Macrotasks'] },
      { questionText: 'What is the difference between `setImmediate()`, `setTimeout()`, and `process.nextTick()` in Node.js?', type: 'technical', difficulty: 'medium', expectedTopics: ['setImmediate', 'setTimeout', 'process.nextTick'] },
      { questionText: 'Explain streams in Node.js. What are the different types of streams and why would you use them for reading large files?', type: 'technical', difficulty: 'medium', expectedTopics: ['Streams', 'Readable', 'Writable', 'Buffer size', 'Memory efficiency'] },
      { questionText: 'How does Node.js handle concurrency if it is single-threaded? Explain worker threads and clustering.', type: 'technical', difficulty: 'medium', expectedTopics: ['Worker threads', 'Clustering', 'Single-threaded concurrency'] },
      { questionText: 'What is Middleware in Express.js? Explain the execution flow and how the `next()` function works.', type: 'technical', difficulty: 'easy', expectedTopics: ['Middleware', 'ExpressJS', 'Request-Response cycle'] },
      { questionText: 'Explain the difference between SQL database integration (using Knex/Sequelize) and NoSQL database integration (using Mongoose) in Node.js.', type: 'technical', difficulty: 'easy', expectedTopics: ['Sequelize', 'Mongoose', 'SQL vs NoSQL'] },
      { questionText: 'How do you secure a REST API in Node.js? Discuss password hashing (bcrypt), JWT tokens, and CORS configuration.', type: 'technical', difficulty: 'medium', expectedTopics: ['JWT', 'bcrypt', 'CORS', 'API Security'] },
      { questionText: 'Explain the difference between WebSockets and REST APIs in Node.js. When would you use Socket.io?', type: 'technical', difficulty: 'easy', expectedTopics: ['WebSockets', 'REST', 'Socket.io', 'Real-time communication'] },
      { questionText: 'What are Event Emitters in Node.js, and how do you handle custom events inside class models?', type: 'technical', difficulty: 'medium', expectedTopics: ['Event Emitters', 'Custom events', 'Publish-Subscribe'] },
      { questionText: 'Explain error handling best practices in Express.js. How do you handle uncaught exceptions and unhandled promise rejections?', type: 'technical', difficulty: 'medium', expectedTopics: ['Error handling', 'Global error handler', 'uncaughtException', 'unhandledRejection'] },
      { questionText: 'What is package-lock.json in Node.js and why is it important in teamwork environments?', type: 'technical', difficulty: 'easy', expectedTopics: ['package-lock.json', 'npm dependency tree', 'Semantic versioning'] },
      { questionText: 'How do you monitor and profiles Node.js applications to find memory leaks or CPU bottlenecks in production?', type: 'technical', difficulty: 'hard', expectedTopics: ['Monitoring', 'Memory leaks', 'V8 profiler', 'Heap dump'] },
      { questionText: 'Tell me about a time when a Node.js API server crashed under high traffic. How did you debug the issue and implement scaling/pooling?', type: 'behavioral', difficulty: 'medium', expectedTopics: ['API scale', 'Load testing', 'Database connection pooling'] }
    ]
  },
  {
    role: 'Python Data Scientist',
    title: 'Python Data Scientist Practice',
    description: 'Acquire core skills in data pipelines, statistics, exploratory data analysis, machine learning algorithms, and model validation.',
    questions: [
      { questionText: 'Explain the bias-variance trade-off in machine learning. How do you identify overfitting and underfitting?', type: 'technical', difficulty: 'medium', expectedTopics: ['Bias-variance', 'Overfitting', 'Underfitting', 'Regularization'] },
      { questionText: 'What is the difference between supervised and unsupervised learning? Give examples of algorithms for both.', type: 'technical', difficulty: 'easy', expectedTopics: ['Supervised learning', 'Unsupervised learning', 'K-Means', 'Random Forest'] },
      { questionText: 'How does the Random Forest algorithm work? What is bagging and how does it reduce variance?', type: 'technical', difficulty: 'medium', expectedTopics: ['Random Forest', 'Bagging', 'Decision Trees', 'Ensemble learning'] },
      { questionText: 'What is cross-validation, and why is it preferred over a simple train-test split?', type: 'technical', difficulty: 'easy', expectedTopics: ['Cross-validation', 'K-Fold', 'Train-test split', 'Model evaluation'] },
      { questionText: 'Explain how you handle missing values and categorical features in a dataset using pandas and scikit-learn.', type: 'technical', difficulty: 'easy', expectedTopics: ['Imputation', 'One-Hot Encoding', 'Label Encoding', 'Pandas'] },
      { questionText: 'Describe the differences between L1 (Lasso) and L2 (Ridge) regularization. How do they affect model weights?', type: 'technical', difficulty: 'hard', expectedTopics: ['L1 regularization', 'L2 regularization', 'Feature selection', 'Gradient descent'] },
      { questionText: 'What are the metrics used to evaluate a classification model? Compare Accuracy, Precision, Recall, and F1-score.', type: 'technical', difficulty: 'easy', expectedTopics: ['Precision', 'Recall', 'F1-score', 'Confusion matrix'] },
      { questionText: 'Explain the ROC-AUC curve. What does the area under the curve represent in a binary classifier?', type: 'technical', difficulty: 'medium', expectedTopics: ['ROC curve', 'AUC', 'True Positive Rate', 'False Positive Rate'] },
      { questionText: 'What is PCA (Principal Component Analysis) and how does it reduce the dimensionality of features?', type: 'technical', difficulty: 'medium', expectedTopics: ['PCA', 'Dimensionality reduction', 'Eigenvalues', 'Covariance matrix'] },
      { questionText: 'Describe K-Means clustering. How do you select the optimal number of clusters using the elbow method?', type: 'technical', difficulty: 'easy', expectedTopics: ['K-Means', 'Clustering', 'Elbow method', 'Silhouette score'] },
      { questionText: 'How do gradient descent and backpropagation work in deep neural networks?', type: 'technical', difficulty: 'hard', expectedTopics: ['Gradient descent', 'Backpropagation', 'Neural networks', 'Activation functions'] },
      { questionText: 'What is feature engineering, and how does it impact model accuracy? Provide examples of feature scaling.', type: 'technical', difficulty: 'easy', expectedTopics: ['Feature engineering', 'Standardization', 'Normalization', 'MinMax scaler'] },
      { questionText: 'Describe a project where you built a machine learning model that had poor initial accuracy. What data analysis and feature adjustment steps did you take to improve it?', type: 'behavioral', difficulty: 'medium', expectedTopics: ['Model improvement', 'Feature engineering', 'EDA', 'Hyperparameter tuning'] }
    ]
  },
  {
    role: 'DevOps Engineer',
    title: 'DevOps Engineer Practice',
    description: 'Master CI/CD workflows, containerization with Docker, orchestration with Kubernetes, Infrastructure as Code with Terraform, and logging/monitoring.',
    questions: [
      { questionText: 'What is CI/CD and how does it help development teams release software faster and more reliably?', type: 'technical', difficulty: 'easy', expectedTopics: ['CI/CD', 'Automated testing', 'Continuous deployment'] },
      { questionText: 'Explain the difference between a virtual machine (VM) and a Docker container. How do container namespaces work?', type: 'technical', difficulty: 'easy', expectedTopics: ['Containers', 'VMs', 'Docker', 'Namespaces', 'Kernel'] },
      { questionText: 'What are the main architectural components of Kubernetes (Control Plane vs Worker Nodes)? Describe ApiServer, Scheduler, and Kubelet.', type: 'technical', difficulty: 'medium', expectedTopics: ['Kubernetes', 'Control Plane', 'Kubelet', 'Scheduler'] },
      { questionText: 'Explain Infrastructure as Code (IaC) and how declarative configuration tools like Terraform maintain state.', type: 'technical', difficulty: 'medium', expectedTopics: ['IaC', 'Terraform state', 'Declarative configuration'] },
      { questionText: 'Compare GitOps with traditional CI/CD workflows. Have you used tools like ArgoCD or Flux?', type: 'technical', difficulty: 'medium', expectedTopics: ['GitOps', 'ArgoCD', 'Declarative deployment', 'Git reconciliation'] },
      { questionText: 'What is Configuration Management? How does Ansible deploy changes without requiring agent software on target nodes?', type: 'technical', difficulty: 'easy', expectedTopics: ['Ansible', 'Agentless configuration', 'YAML Playbooks'] },
      { questionText: 'How do you implement Blue-Green deployments and Canary deployments? What are the benefits of each?', type: 'technical', difficulty: 'medium', expectedTopics: ['Blue-Green deployment', 'Canary deployment', 'Traffic splitting', 'Rollback strategy'] },
      { questionText: 'Describe the Prometheus monitoring architecture. How does it collect metrics, and how does Alertmanager handle routing alerts?', type: 'technical', difficulty: 'medium', expectedTopics: ['Prometheus', 'Pull metrics', 'Alertmanager', 'Grafana integration'] },
      { questionText: 'What is the difference between rolling updates and recreate deployment strategies in Kubernetes?', type: 'technical', difficulty: 'easy', expectedTopics: ['Kubernetes Deployments', 'Rolling update', 'Recreate', 'Zero downtime'] },
      { questionText: 'Explain the centralized logging concept. What are the components of the ELK/EFK stack (Elasticsearch, Logstash/Fluentd, Kibana)?', type: 'technical', difficulty: 'medium', expectedTopics: ['ELK Stack', 'Elasticsearch', 'Kibana', 'Logstash', 'Log aggregation'] },
      { questionText: 'What is the role of a reverse proxy like Nginx or Traefik in a Kubernetes cluster (Ingress Controller)?', type: 'technical', difficulty: 'medium', expectedTopics: ['Ingress Controller', 'Nginx Ingress', 'SSL termination', 'Reverse proxy'] },
      { questionText: 'Describe how Linux namespaces and cgroups allow Docker to isolate processes and limit system resources.', type: 'technical', difficulty: 'hard', expectedTopics: ['cgroups', 'Namespaces', 'Linux Kernel', 'Resource limits'] },
      { questionText: 'Tell me about a production incident where a container deployment failed and locked up database connections. How did you debug the cluster and recover?', type: 'behavioral', difficulty: 'medium', expectedTopics: ['Troubleshooting', 'Pod logs', 'Kubectl describe', 'Resource constraints'] }
    ]
  },
  {
    role: 'UI/UX Designer',
    title: 'UI/UX Designer Practice',
    description: 'Test your grasp of design systems, user research methodologies, prototyping, usability testing, and web accessibility standards.',
    questions: [
      { questionText: 'What is Design Thinking? Describe the five stages of this user-centered design process.', type: 'technical', difficulty: 'easy', expectedTopics: ['Design Thinking', 'Empathize', 'Define', 'Ideate', 'Prototype', 'Test'] },
      { questionText: 'How do you conduct user research? What is the difference between qualitative and quantitative research methods?', type: 'technical', difficulty: 'easy', expectedTopics: ['User research', 'Qualitative research', 'Quantitative research', 'Surveys', 'Interviews'] },
      { questionText: 'Explain the concept of Information Architecture (IA). How does card sorting help organize navigation hierarchies?', type: 'technical', difficulty: 'medium', expectedTopics: ['Information Architecture', 'Card sorting', 'User navigation'] },
      { questionText: 'What is the difference between a wireframe, a mockup, and a high-fidelity prototype?', type: 'technical', difficulty: 'easy', expectedTopics: ['Wireframe', 'Mockup', 'Prototype', 'Fidelity levels'] },
      { questionText: 'What are Jakob Nielsen\'s 10 Usability Heuristics? Choose two and explain how they apply to user interface design.', type: 'technical', difficulty: 'hard', expectedTopics: ['Usability Heuristics', 'User control', 'Error prevention', 'Flexibility'] },
      { questionText: 'Explain the role of typography in visual hierarchy. How do font weight, scale, and line-height affect readability?', type: 'technical', difficulty: 'easy', expectedTopics: ['Typography', 'Visual hierarchy', 'Readability', 'Contrast'] },
      { questionText: 'What is Web Accessibility (WCAG 2.1)? How do you ensure your designs are accessible to color-blind and visually impaired users?', type: 'technical', difficulty: 'medium', expectedTopics: ['WCAG', 'Accessibility', 'Color contrast', 'Screen readers'] },
      { questionText: 'Describe design systems. Why are they useful in software engineering, and how do you build component libraries?', type: 'technical', difficulty: 'medium', expectedTopics: ['Design systems', 'Atomic design', 'Reusable components', 'Style guides'] },
      { questionText: 'What is Usability Testing? How do you formulate test tasks and evaluate usability metrics like task success rate?', type: 'technical', difficulty: 'medium', expectedTopics: ['Usability testing', 'User tasks', 'Metrics', 'Success rate'] },
      { questionText: 'How do you design for different screen sizes (Responsive vs Adaptive Design)? What are design breakpoints?', type: 'technical', difficulty: 'easy', expectedTopics: ['Responsive design', 'Adaptive design', 'Breakpoints', 'Grid systems'] },
      { questionText: 'Explain the concept of User Persona. How do you construct archetypes based on target user research data?', type: 'technical', difficulty: 'easy', expectedTopics: ['User Persona', 'User archetype', 'User needs', 'Pain points'] },
      { questionText: 'What is the difference between UX writing and copy writing? How does microcopy guide user interactions?', type: 'technical', difficulty: 'medium', expectedTopics: ['UX writing', 'Microcopy', 'User guidance', 'Call-To-Action'] },
      { questionText: 'Tell me about a project where user testing feedback completely contradicted your initial design decisions. How did you react and iterate?', type: 'behavioral', difficulty: 'medium', expectedTopics: ['Feedback integration', 'User testing', 'Design iterations', 'User empathy'] }
    ]
  },
  {
    role: 'Product Manager',
    title: 'Product Manager Practice',
    description: 'Demonstrate product strategy, roadmapping, prioritization methodologies, user story creation, and data analytics capabilities.',
    questions: [
      { questionText: 'What is a Product Lifecycle? Describe the stages from introduction to growth, maturity, and decline.', type: 'technical', difficulty: 'easy', expectedTopics: ['Product Lifecycle', 'Growth strategies', 'Maturity stage'] },
      { questionText: 'How do you prioritize a product backlog? Explain prioritization frameworks like RICE, MoSCoW, or Kano Model.', type: 'technical', difficulty: 'medium', expectedTopics: ['RICE framework', 'MoSCoW method', 'Kano Model', 'Prioritization'] },
      { questionText: 'What is a Product Roadmap, and how do you balance long-term strategic goals with short-term engineering fixes?', type: 'technical', difficulty: 'easy', expectedTopics: ['Product roadmap', 'Strategic goals', 'Feature requests'] },
      { questionText: 'How do you write effective user stories? What are the components of a user story, and what are acceptance criteria?', type: 'technical', difficulty: 'easy', expectedTopics: ['User stories', 'Acceptance criteria', 'INVEST criteria'] },
      { questionText: 'Describe A/B testing. How do you design an A/B test, choose metrics, and determine statistical significance?', type: 'technical', difficulty: 'medium', expectedTopics: ['A/B testing', 'Hypothesis testing', 'Metrics', 'Statistical significance'] },
      { questionText: 'What are the key differences between a Product Manager, a Product Owner, and a Project Manager?', type: 'technical', difficulty: 'easy', expectedTopics: ['PM vs PO', 'Project Manager', 'Agile roles'] },
      { questionText: 'Explain how you define and track Product-Market Fit (PMF). What metrics indicate PMF has been achieved?', type: 'technical', difficulty: 'medium', expectedTopics: ['Product-Market Fit', 'Retention rate', 'Net Promoter Score', 'Customer acquisition'] },
      { questionText: 'What is the North Star Metric? Why is it important, and how does it align team focus in SaaS applications?', type: 'technical', difficulty: 'medium', expectedTopics: ['North Star Metric', 'SaaS metrics', 'KPI alignment', 'User value'] },
      { questionText: 'How do you handle feature creep? Tell me about a time when you had to cut scope to meet a product launch deadline.', type: 'behavioral', difficulty: 'medium', expectedTopics: ['Feature creep', 'Scope cutting', 'Launch MVP', 'Trade-offs'] },
      { questionText: 'Describe how you conduct competitor analysis. What sources of information do you use to evaluate market opportunities?', type: 'technical', difficulty: 'easy', expectedTopics: ['Competitor analysis', 'Market opportunity', 'SWOT analysis'] },
      { questionText: 'Explain customer churn. How do you analyze user churn pathways and design retention-focused features?', type: 'technical', difficulty: 'medium', expectedTopics: ['User churn', 'Retention cohort', 'Customer lifecycle'] },
      { questionText: 'How do you build alignment among cross-functional stakeholders (engineering, sales, marketing) when introducing controversial roadmap changes?', type: 'technical', difficulty: 'hard', expectedTopics: ['Stakeholder alignment', 'Controversial decisions', 'Roadmap consensus'] },
      { questionText: 'Describe a product launch that failed. What did you learn from the post-mortem analysis, and how did you apply that to future products?', type: 'behavioral', difficulty: 'hard', expectedTopics: ['Failure analysis', 'Product post-mortem', 'Customer feedback', 'Lessons learned'] }
    ]
  }
];

async function seed() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGO_CONN_STR);
    console.log('Connected to MongoDB.');

    console.log('Clearing existing practice interviews...');
    await PracticeInterview.deleteMany({});
    console.log('Existing practice interviews cleared.');

    console.log(`Seeding ${data.length} practice interviews...`);
    await PracticeInterview.insertMany(data);
    console.log('Practice interviews seeded successfully!');
    
    process.exit(0);
  } catch (err) {
    console.error('Error during seeding:', err);
    process.exit(1);
  }
}

seed();
