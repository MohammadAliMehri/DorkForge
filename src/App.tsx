import { useState, useMemo } from 'react';
import { 
  Terminal, 
  ShieldAlert, 
  Copy, 
  Check, 
  ExternalLink, 
  Search, 
  FileText, 
  Database, 
  Lock, 
  FolderOpen, 
  Globe, 
  Layers, 
  Plus, 
  Trash2, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  Cloud
} from 'lucide-react';

// Dork Query Interface
interface Dork {
  id: string;
  name: string;
  description: string;
  query: string;
  category: 'configs' | 'databases' | 'documents' | 'login' | 'indexing' | 'cloud' | 'custom';
}

// Initial dorks list
const INITIAL_DORKS: Dork[] = [
  // Log & Config Files
  {
    id: 'env_files',
    name: 'Environment Config Files',
    description: 'Finds exposed database credentials, API keys, and environment variables.',
    query: 'filetype:env OR ext:env OR intext:DB_PASSWORD OR intext:AWS_ACCESS_KEY_ID OR intext:DATABASE_URL',
    category: 'configs'
  },
  {
    id: 'git_config',
    name: 'Git Version Control Folders',
    description: 'Locates publicly accessible .git config, logs, or commit histories.',
    query: 'inurl:/.git/config OR inurl:/.git/HEAD OR inurl:/.gitignore OR inurl:/.git-credentials',
    category: 'configs'
  },
  {
    id: 'php_wp_config',
    name: 'WordPress & PHP Configs',
    description: 'Searches for configuration files containing DB configurations and salt keys.',
    query: 'filename:wp-config.php OR filename:config.php OR intext:DB_PASSWORD OR inurl:config.php.bak',
    category: 'configs'
  },
  {
    id: 'web_server_configs',
    name: 'Web Server Config Files',
    description: 'Identifies Apache, Nginx, or IIS configuration exposure.',
    query: 'filename:web.config OR filename:httpd.conf OR filename:nginx.conf OR filename:.htaccess',
    category: 'configs'
  },
  {
    id: 'package_managers',
    name: 'Dependency & Package Configs',
    description: 'Finds composer.json, package.json, or package-lock.json containing packages and metadata.',
    query: 'filename:composer.json OR filename:package.json OR filename:package-lock.json OR filename:yarn.lock',
    category: 'configs'
  },
  {
    id: 'server_logs',
    name: 'Exposed Log Files',
    description: 'Finds active system, server, or debug logs containing stack traces and sensitive error data.',
    query: 'filetype:log "error" OR "warning" OR "debug" OR "exception" OR "stack trace"',
    category: 'configs'
  },

  // Database & Backups
  {
    id: 'sql_backups',
    name: 'SQL Database Dumps',
    description: 'Finds raw SQL database dumps, schema definitions, and migration files.',
    query: 'filetype:sql OR ext:sql OR inurl:backup.sql OR inurl:dump.sql OR filename:db.sql',
    category: 'databases'
  },
  {
    id: 'db_admin_tools',
    name: 'Database Admin Portals',
    description: 'Finds database administration interfaces like phpMyAdmin, Adminer, or pgAdmin.',
    query: 'inurl:/phpmyadmin/ OR inurl:/pma/ OR inurl:/adminer.php OR inurl:/dbadmin/ OR inurl:/pgadmin/',
    category: 'databases'
  },
  {
    id: 'backup_archives',
    name: 'Compressed Backups & Archives',
    description: 'Identifies backup zip, tar.gz, or rar files that might contain code or site exports.',
    query: 'filetype:zip OR filetype:tar.gz OR filetype:tgz OR filetype:rar OR filetype:bak "backup" OR "dump" OR "archive"',
    category: 'databases'
  },
  {
    id: 'redis_mongo_conf',
    name: 'NoSQL & Cache Configurations',
    description: 'Finds exposed configuration files for Redis, MongoDB, or Elasticsearch.',
    query: 'filetype:conf "redis.conf" OR "mongodb.conf" OR filename:elasticsearch.yml',
    category: 'databases'
  },
  {
    id: 'temp_backup_exts',
    name: 'Editor Temporary/Backup Files',
    description: 'Locates editor temp files (.swp, .bak, .old) which bypass standard access controls.',
    query: 'ext:swp OR ext:swo OR ext:tmp OR ext:old OR ext:bak OR ext:save',
    category: 'databases'
  },

  // Public Documents
  {
    id: 'pdf_internal',
    name: 'PDF Documents (Internal/Restricted)',
    description: 'Finds PDF manuals, invoices, or reports containing restrictive access markings.',
    query: 'filetype:pdf "confidential" OR "internal use" OR "restricted" OR "not for distribution"',
    category: 'documents'
  },
  {
    id: 'doc_confidential',
    name: 'Word Documents (Confidential)',
    description: 'Finds exposed administrative documents or draft proposals.',
    query: 'filetype:doc OR filetype:docx "confidential" OR "internal only" OR "draft"',
    category: 'documents'
  },
  {
    id: 'xls_passwords',
    name: 'Excel Spreadsheets (Finance/Salaries)',
    description: 'Scans for spreadsheet listings containing budgets, salaries, or login details.',
    query: 'filetype:xls OR filetype:xlsx "salary" OR "budget" OR "password" OR "employee" OR "roster"',
    category: 'documents'
  },
  {
    id: 'ppt_presentations',
    name: 'PowerPoint Presentations',
    description: 'Finds company slideshows that could leak architectural designs or business plans.',
    query: 'filetype:ppt OR filetype:pptx "internal use only" OR "restricted"',
    category: 'documents'
  },
  {
    id: 'txt_api_secrets',
    name: 'Text Files with Secrets/Keys',
    description: 'Searches for raw text/rich text files containing api keys or credentials.',
    query: 'filetype:txt OR filetype:rtf "api_key" OR "secret" OR "password" OR "token"',
    category: 'documents'
  },

  // Login & Admin Panels
  {
    id: 'admin_login',
    name: 'Admin & Portal Login Interfaces',
    description: 'Locates standard administration panels, user dashboards, and authentication portals.',
    query: 'inurl:admin OR inurl:login OR inurl:dashboard OR inurl:portal OR inurl:signin OR inurl:controlpanel',
    category: 'login'
  },
  {
    id: 'sso_auth_endpoints',
    name: 'SSO & Keycloak Auth Servers',
    description: 'Finds identity providers, single-sign-on setup screens, or Okta/Keycloak portals.',
    query: 'inurl:sso OR inurl:keycloak OR inurl:auth OR inurl:oauth OR inurl:openid-configuration',
    category: 'login'
  },
  {
    id: 'swagger_api_docs',
    name: 'API Documentation & Swagger UI',
    description: 'Finds Swagger, ReDoc, or OpenAPI pages that map all backend routes and structures.',
    query: 'inurl:swagger OR inurl:api-docs OR inurl:apidocs OR inurl:redoc OR filename:swagger.json OR filename:openapi.yaml',
    category: 'login'
  },
  {
    id: 'jenkins_ci_cd',
    name: 'CI/CD Pipelines & Jenkins Portals',
    description: 'Identifies exposed build systems, Jenkins dashboards, or GitLab CI consoles.',
    query: 'inurl:jenkins OR intext:"Dashboard [Jenkins]" OR inurl:gitlab-ci OR inurl:teamcity',
    category: 'login'
  },
  {
    id: 'cms_admin',
    name: 'CMS Administrator Dashboards',
    description: 'Finds login screens for WordPress, Drupal, Joomla, or Typo3 CMS instances.',
    query: 'inurl:wp-login.php OR inurl:wp-admin OR inurl:administrator OR inurl:wp-content OR inurl:user/login',
    category: 'login'
  },

  // Directory Indexing
  {
    id: 'root_index_of',
    name: 'Directory Listing (Root)',
    description: 'Finds server folders with directory browsing enabled, exposing file systems.',
    query: 'intitle:"index of /"',
    category: 'indexing'
  },
  {
    id: 'private_index_of',
    name: 'Directory Listing (Private/Admin)',
    description: 'Finds index listings containing admin folders, database files, or site backups.',
    query: 'intitle:"index of" "admin" OR "backup" OR "db" OR "private" OR "secrets"',
    category: 'indexing'
  },
  {
    id: 'server_status_pages',
    name: 'Web Server Status & Stats',
    description: 'Finds status or info pages for Nginx or Apache, exposing connections and paths.',
    query: 'inurl:server-status OR inurl:server-info OR inurl:status-info',
    category: 'indexing'
  },
  {
    id: 'webdav_ftp_dirs',
    name: 'WebDAV & FTP Directories',
    description: 'Detects public WebDAV folders or open FTP directory index interfaces.',
    query: 'intitle:"index of" "webdav" OR "ftp" OR "upload"',
    category: 'indexing'
  },

  // Cloud Exposure
  {
    id: 's3_buckets',
    name: 'Exposed S3 & Cloud Buckets',
    description: 'Searches for files stored on Amazon S3 or Google Cloud Storage matching target keyword.',
    query: 'site:s3.amazonaws.com OR site:storage.googleapis.com OR site:amazonaws.com',
    category: 'cloud'
  },
  {
    id: 'firebase_databases',
    name: 'Firebase Realtime Databases',
    description: 'Checks for public Firebase databases exposing JSON trees.',
    query: 'inurl:firebaseio.com',
    category: 'cloud'
  },
  {
    id: 'trello_boards',
    name: 'Public Trello Boards',
    description: 'Locates open corporate Trello boards containing proprietary or sensitive data.',
    query: 'site:trello.com AND intext:"private" AND intext:"password"',
    category: 'cloud'
  }
];

export default function App() {
  // States
  const [domain, setDomain] = useState<string>('');
  const [excludeSubdomains, setExcludeSubdomains] = useState<boolean>(false);
  const [dorks, setDorks] = useState<Dork[]>(INITIAL_DORKS);
  const [selectedDorkIds, setSelectedDorkIds] = useState<Set<string>>(new Set(INITIAL_DORKS.map(d => d.id)));
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Custom Dork Builder States
  interface CustomBuilderRow {
    id: string;
    operator: 'site:' | 'filetype:' | 'inurl:' | 'intitle:' | 'intext:' | 'raw';
    value: string;
    exclude: boolean;
  }
  const [builderRows, setBuilderRows] = useState<CustomBuilderRow[]>([
    { id: 'row_1', operator: 'filetype:', value: '', exclude: false }
  ]);
  const [builderLogic, setBuilderLogic] = useState<'AND' | 'OR'>('AND');
  const [builderName, setBuilderName] = useState<string>('');
  const [customError, setCustomError] = useState<string>('');
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  // Accordion Expand States
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    configs: true,
    databases: true,
    documents: true,
    login: true,
    indexing: true,
    cloud: true,
    custom: true
  });

  // Modal State for Help Panel
  const [showHelp, setShowHelp] = useState<boolean>(false);

  // Category Configuration
  const categories = useMemo(() => [
    { id: 'configs', name: 'Log & Config Files', icon: FileText, color: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5' },
    { id: 'databases', name: 'Exposed Database & Backups', icon: Database, color: 'text-violet-400 border-violet-500/20 bg-violet-500/5' },
    { id: 'documents', name: 'Publicly Exposed Documents', icon: Layers, color: 'text-cyan-400 border-cyan-500/20 bg-cyan-500/5' },
    { id: 'login', name: 'Login & Admin Panels', icon: Lock, color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' },
    { id: 'indexing', name: 'Directory Indexing', icon: FolderOpen, color: 'text-rose-400 border-rose-500/20 bg-rose-500/5' },
    { id: 'cloud', name: 'Cloud & SaaS Exposure', icon: Cloud, color: 'text-sky-400 border-sky-500/20 bg-sky-500/5' },
    { id: 'custom', name: 'Custom Built Dorks', icon: Terminal, color: 'text-amber-400 border-amber-500/20 bg-amber-500/5' }
  ], []);

  // Filtered Dorks based on Search
  const filteredDorks = useMemo(() => {
    if (!searchQuery.trim()) return dorks;
    const queryLower = searchQuery.toLowerCase();
    return dorks.filter(dork => 
      dork.name.toLowerCase().includes(queryLower) ||
      dork.description.toLowerCase().includes(queryLower) ||
      dork.query.toLowerCase().includes(queryLower)
    );
  }, [dorks, searchQuery]);

  // Construct Final Google Query for a single dork
  const formatQuery = (dork: Dork) => {
    const cleanDomain = domain.trim();
    
    // Cloud SaaS platforms have slightly different context
    if (dork.category === 'cloud') {
      if (!cleanDomain) {
        return dork.query;
      }
      // If domain specified, filter cloud files or site references matching target name
      const domainKeyword = cleanDomain.split('.')[0]; // e.g. "example" from "example.com"
      
      if (dork.id === 's3_buckets') {
        return `(site:s3.amazonaws.com OR site:storage.googleapis.com OR site:amazonaws.com) "${cleanDomain}"`;
      }
      if (dork.id === 'trello_boards') {
        return `site:trello.com AND "${domainKeyword}" AND ("private" OR "password" OR "login")`;
      }
      return `${dork.query} "${cleanDomain}"`;
    }

    if (!cleanDomain) {
      return dork.query;
    }

    // Exclude subdomains syntax (specifically excluding standard www)
    const sitePrefix = excludeSubdomains 
      ? `site:${cleanDomain} -site:www.${cleanDomain}`
      : `site:${cleanDomain}`;

    return `${sitePrefix} (${dork.query})`;
  };

  // Memoized lists of queries
  const generatedQueries = useMemo(() => {
    return dorks
      .filter(dork => selectedDorkIds.has(dork.id))
      .map(dork => ({
        ...dork,
        fullQuery: formatQuery(dork)
      }));
  }, [dorks, selectedDorkIds, domain, excludeSubdomains]);

  // Handle single copy
  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Handle copy all
  const handleCopyAll = () => {
    if (generatedQueries.length === 0) return;
    const allText = generatedQueries.map(q => q.fullQuery).join('\n');
    navigator.clipboard.writeText(allText);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  // Launch a dork in Google
  const launchGoogle = (query: string) => {
    const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    window.open(url, '_blank');
  };

  // Launch all active dorks (in batches or alert pop-up limits)
  const launchAll = () => {
    if (generatedQueries.length === 0) return;
    const confirmLaunch = window.confirm(
      `Warning: This will attempt to open ${generatedQueries.length} new browser tab(s). Your browser's pop-up blocker may prevent this. Do you want to proceed?`
    );
    if (!confirmLaunch) return;
    generatedQueries.forEach((q) => {
      launchGoogle(q.fullQuery);
    });
  };

  // Toggle single selection
  const toggleDorkSelection = (id: string) => {
    const newSelection = new Set(selectedDorkIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedDorkIds(newSelection);
  };

  // Category selectors (select all or clear all inside category)
  const toggleCategorySelection = (catId: string) => {
    const catDorks = dorks.filter(d => d.category === catId);
    const catDorkIds = catDorks.map(d => d.id);
    const hasUnselected = catDorkIds.some(id => !selectedDorkIds.has(id));
    
    const newSelection = new Set(selectedDorkIds);
    if (hasUnselected) {
      // Select all in this category
      catDorkIds.forEach(id => newSelection.add(id));
    } else {
      // Unselect all in this category
      catDorkIds.forEach(id => newSelection.delete(id));
    }
    setSelectedDorkIds(newSelection);
  };

  // Expand / collapse single category
  const toggleExpand = (catId: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  // Custom Dork Builder Handlers
  const addBuilderRow = () => {
    setBuilderRows(prev => [
      ...prev,
      { id: `row_${Date.now()}`, operator: 'inurl:', value: '', exclude: false }
    ]);
  };

  const updateBuilderRow = (id: string, updates: Partial<CustomBuilderRow>) => {
    setBuilderRows(prev => prev.map(row => row.id === id ? { ...row, ...updates } : row));
  };

  const deleteBuilderRow = (id: string) => {
    setBuilderRows(prev => prev.filter(row => row.id !== id));
  };

  const getOperatorStyle = (op: string) => {
    switch (op) {
      case 'site:': return 'bg-purple-500/10 border-purple-500/20 text-purple-400';
      case 'filetype:': return 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400';
      case 'inurl:': return 'bg-blue-500/10 border-blue-500/20 text-blue-400';
      case 'intitle:': return 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400';
      case 'intext:': return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';
      case 'raw': return 'bg-slate-900 border-slate-800 text-slate-300';
      default: return 'bg-slate-900 border-slate-850 text-slate-300';
    }
  };

  const getPlaceholder = (op: string) => {
    switch (op) {
      case 'site:': return 'example.com';
      case 'filetype:': return 'pdf, sql, env, log';
      case 'inurl:': return 'admin, login, api/v1';
      case 'intitle:': return '"index of", dashboard';
      case 'intext:': return '"DB_PASSWORD", "secret"';
      case 'raw': return 'search term (e.g. config)';
      default: return 'value';
    }
  };

  // Compile Query preview inside the builder
  const compiledBuilderQuery = useMemo(() => {
    const parts = builderRows
      .map(row => {
        const val = row.value.trim();
        if (!val) return '';
        
        let formattedVal = val;
        if (row.operator === 'raw') {
          if (val.includes(' ') && !val.startsWith('"') && !val.endsWith('"')) {
            formattedVal = `"${val}"`;
          }
        }
        
        const op = row.operator === 'raw' ? '' : row.operator;
        const prefix = row.exclude ? '-' : '';
        return `${prefix}${op}${formattedVal}`;
      })
      .filter(Boolean);

    if (parts.length === 0) return '';
    if (parts.length === 1) return parts[0];
    
    return builderLogic === 'OR' ? parts.join(' OR ') : parts.join(' ');
  }, [builderRows, builderLogic]);

  // Compiled full Google search preview (with target domain site constraints if set)
  const compiledGoogleQuery = useMemo(() => {
    const cleanDomain = domain.trim();
    if (!compiledBuilderQuery) return '';
    if (!cleanDomain) return compiledBuilderQuery;
    
    const sitePrefix = excludeSubdomains 
      ? `site:${cleanDomain} -site:www.${cleanDomain}`
      : `site:${cleanDomain}`;

    const needsParenthesis = compiledBuilderQuery.includes(' ') || builderLogic === 'OR';
    return `${sitePrefix} ${needsParenthesis ? `(${compiledBuilderQuery})` : compiledBuilderQuery}`;
  }, [domain, excludeSubdomains, compiledBuilderQuery, builderLogic]);

  const saveBuilderQueryToWorkspace = () => {
    setCustomError('');
    if (!compiledBuilderQuery) {
      setCustomError('Cannot save an empty query chain. Please add parameters first.');
      return;
    }

    const name = builderName.trim() || `Custom Chain Dork (${builderLogic})`;
    const newId = `custom_${Date.now()}`;
    
    const newDork: Dork = {
      id: newId,
      name: name,
      description: `Custom query built with operator chain: ${builderRows.map(r => `${r.exclude ? '-' : ''}${r.operator}${r.value}`).filter(Boolean).join(` ${builderLogic} `)}`,
      query: compiledBuilderQuery,
      category: 'custom'
    };

    setDorks(prev => [...prev, newDork]);
    setSelectedDorkIds(prev => {
      const updated = new Set(prev);
      updated.add(newId);
      return updated;
    });

    // Reset name & show success animation state
    setBuilderName('');
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
    setExpandedCategories(prev => ({ ...prev, custom: true }));
  };

  // Remove Custom Dork
  const handleRemoveCustomDork = (id: string) => {
    setDorks(prev => prev.filter(d => d.id !== id));
    setSelectedDorkIds(prev => {
      const updated = new Set(prev);
      updated.delete(id);
      return updated;
    });
  };

  // Global Presets
  const selectAllGlobal = () => {
    setSelectedDorkIds(new Set(dorks.map(d => d.id)));
  };

  const clearAllGlobal = () => {
    setSelectedDorkIds(new Set());
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Terminal className="h-6.5 w-6.5 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-100 via-indigo-100 to-cyan-300 bg-clip-text text-transparent m-0 flex items-center gap-1.5 leading-none">
                DorkForge <span className="text-[10px] uppercase font-semibold bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 px-1.5 py-0.5 rounded tracking-widest leading-none">Beta</span>
              </h1>
              <p className="text-[11px] text-slate-400 mt-0.5 font-medium leading-none">Advanced Google Search Query Builder</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowHelp(true)}
              className="p-2 text-slate-400 hover:text-slate-100 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg transition-all flex items-center gap-1.5 text-xs font-medium cursor-pointer"
              title="Syntax Reference Help"
            >
              <HelpCircle className="h-4 w-4 text-cyan-400" />
              <span className="hidden sm:inline">Dork Syntax Reference</span>
            </button>
            
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noreferrer"
              className="p-2 text-slate-400 hover:text-slate-100 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg transition-all text-xs font-medium cursor-pointer flex items-center gap-1.5"
            >
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              <span>Ethical Use Only</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* App Info Ribbon */}
        <div className="mb-8 p-4 rounded-xl border border-indigo-500/10 bg-gradient-to-r from-indigo-500/5 via-cyan-500/5 to-transparent flex flex-col md:flex-row md:items-center gap-4 justify-between">
          <div className="flex gap-3 items-start md:items-center">
            <Sparkles className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5 md:mt-0" />
            <p className="text-xs text-slate-300 leading-relaxed">
              Google Dorking utilizes standard advanced operators to locate data indexed on search engines. Maintain target authority and follow disclosure directives.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></div>
            <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-widest font-semibold">100% Client-Side / Zero Logs</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form & Inputs */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            
            {/* Global Settings Card */}
            <section className="bg-slate-900/40 backdrop-blur-md p-6 rounded-2xl border border-slate-900 hover:border-slate-800 transition-all shadow-xl">
              <div className="flex items-center gap-2 mb-4">
                <Globe className="h-5 w-5 text-cyan-400" />
                <h2 className="text-base font-semibold text-slate-200 m-0">Global Scan Target</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="target-domain" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Target Domain</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Search className="h-4.5 w-4.5 text-slate-500" />
                    </div>
                    <input
                      id="target-domain"
                      type="text"
                      className="block w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-slate-800 focus:border-cyan-500/50 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/10 font-mono text-sm transition-all"
                      placeholder="example.com"
                      value={domain}
                      onChange={(e) => setDomain(e.target.value)}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    Leave blank to generate general dork search queries. Do not include protocols (http://, https://).
                  </p>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/40 border border-slate-900/80">
                  <div className="pr-4">
                    <label htmlFor="exclude-subdomains" className="text-sm font-semibold text-slate-200 cursor-pointer">Exclude WWW Subdomain</label>
                    <p className="text-xs text-slate-500 mt-0.5">Appends <code className="text-indigo-400 font-normal font-mono bg-indigo-950/20 px-1 py-0.5 rounded">-site:www.target.com</code> to restrict searches to custom hosts.</p>
                  </div>
                  <button
                    id="exclude-subdomains"
                    onClick={() => setExcludeSubdomains(!excludeSubdomains)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${excludeSubdomains ? 'bg-cyan-500' : 'bg-slate-800'}`}
                  >
                    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${excludeSubdomains ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>
            </section>

            {/* Custom Query Builder Section */}
            <section className="bg-slate-900/40 backdrop-blur-md p-6 rounded-2xl border border-slate-900 hover:border-slate-800 transition-all shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-900/60">
                <div className="flex items-center gap-2">
                  <Terminal className="h-5 w-5 text-amber-400" />
                  <h2 className="text-base font-semibold text-slate-200 m-0">Custom Query Builder</h2>
                </div>
                
                {/* Global Chain Logic: AND / OR Toggle */}
                <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-850">
                  <span className="text-[10px] uppercase font-bold text-slate-500 px-2 font-sans flex items-center">Chain Logic:</span>
                  <button
                    type="button"
                    onClick={() => setBuilderLogic('AND')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                      builderLogic === 'AND'
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent font-medium'
                    }`}
                  >
                    Match All (AND)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBuilderLogic('OR')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                      builderLogic === 'OR'
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent font-medium'
                    }`}
                  >
                    Match Any (OR)
                  </button>
                </div>
              </div>

              {/* Builder Inputs */}
              <div className="space-y-4">
                {/* Query Name */}
                <div className="flex flex-col sm:flex-row gap-4 items-end font-sans">
                  <div className="flex-1 w-full">
                    <label htmlFor="builder-name" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Query Label / Title</label>
                    <input
                      id="builder-name"
                      type="text"
                      className="block w-full px-3.5 py-2 bg-slate-950/80 border border-slate-850 focus:border-amber-500/50 rounded-xl text-slate-100 placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/10 text-xs transition-all font-medium"
                      placeholder="e.g. Exposed Database Backups"
                      value={builderName}
                      onChange={(e) => setBuilderName(e.target.value)}
                    />
                  </div>
                </div>

                {/* Rows List */}
                <div className="space-y-3 font-sans">
                  {builderRows.length === 0 ? (
                    <div className="text-center py-6 bg-slate-950/30 rounded-xl border border-dashed border-slate-850">
                      <p className="text-xs text-slate-500 m-0">No parameters defined. Click "Add Parameter" to start building your query.</p>
                    </div>
                  ) : (
                    builderRows.map((row) => (
                      <div key={row.id} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-3 bg-slate-950/40 border border-slate-900 rounded-xl">
                        
                        {/* Include / Exclude Toggle */}
                        <button
                          type="button"
                          onClick={() => updateBuilderRow(row.id, { exclude: !row.exclude })}
                          className={`px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider border cursor-pointer transition-all flex items-center justify-center gap-1.5 shrink-0 ${
                            row.exclude
                              ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/20'
                              : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20'
                          }`}
                          title={row.exclude ? "Excluding this pattern from query (adds -)" : "Including this pattern in query"}
                        >
                          <span className="text-xs font-mono leading-none">{row.exclude ? '-' : '+'}</span>
                          <span className="leading-none">{row.exclude ? 'Exclude' : 'Include'}</span>
                        </button>

                        {/* Dropdown Operator Selector */}
                        <select
                          value={row.operator}
                          onChange={(e) => updateBuilderRow(row.id, { operator: e.target.value as any })}
                          className={`px-3 py-2 bg-slate-950 border rounded-lg text-xs font-semibold focus:outline-none transition-all cursor-pointer ${getOperatorStyle(row.operator)}`}
                        >
                          <option value="site:" className="bg-slate-955 text-slate-100">site: (Domain)</option>
                          <option value="filetype:" className="bg-slate-955 text-slate-100">filetype: (Extension)</option>
                          <option value="inurl:" className="bg-slate-955 text-slate-100">inurl: (In URL)</option>
                          <option value="intitle:" className="bg-slate-955 text-slate-100">intitle: (In Title)</option>
                          <option value="intext:" className="bg-slate-955 text-slate-100">intext: (In Body)</option>
                          <option value="raw" className="bg-slate-955 text-slate-100">Raw Keyword</option>
                        </select>

                        {/* Text Value Input */}
                        <input
                          type="text"
                          className="flex-1 min-w-[120px] px-3.5 py-2 bg-slate-950/80 border border-slate-850 focus:border-cyan-500/50 rounded-lg text-slate-100 placeholder-slate-700 focus:outline-none text-xs transition-all font-mono"
                          placeholder={`e.g. ${getPlaceholder(row.operator)}`}
                          value={row.value}
                          onChange={(e) => updateBuilderRow(row.id, { value: e.target.value })}
                        />

                        {/* Delete Row button */}
                        <button
                          type="button"
                          onClick={() => deleteBuilderRow(row.id)}
                          className="p-2 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-rose-500/30 text-slate-400 hover:text-rose-400 rounded-lg transition-all flex items-center justify-center cursor-pointer"
                          title="Remove Parameter"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        
                      </div>
                    ))
                  )}
                </div>

                {/* Add Parameter / Clear Actions */}
                <div className="flex items-center justify-between gap-4 pt-1 font-sans">
                  <button
                    type="button"
                    onClick={addBuilderRow}
                    className="px-3.5 py-2 bg-indigo-500/10 hover:bg-indigo-500 border border-indigo-500/20 hover:border-indigo-500 text-indigo-400 hover:text-slate-950 font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Plus className="h-4.5 w-4.5" />
                    <span>Add Parameter</span>
                  </button>

                  {builderRows.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setBuilderRows([])}
                      className="px-3.5 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-300 font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Clear Chain</span>
                    </button>
                  )}
                </div>

                {/* Real-time Preview */}
                {compiledBuilderQuery && (
                  <div className="mt-4 p-4 rounded-xl border border-slate-850 bg-slate-950/60 space-y-3.5 font-sans">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-sans">Chained Builder Query</span>
                      <div className="font-mono text-xs text-amber-300 bg-slate-950 p-3 rounded-lg border border-slate-900 overflow-x-auto whitespace-pre scrollbar-none mt-1 select-all">
                        {compiledBuilderQuery}
                      </div>
                    </div>

                    {compiledGoogleQuery !== compiledBuilderQuery && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-sans flex items-center gap-1 mt-1">
                          <Globe className="h-3 w-3 text-cyan-400" />
                          <span>Google Search Query (Including Target Domain)</span>
                        </span>
                        <div className="font-mono text-xs text-cyan-300 bg-slate-950 p-3 rounded-lg border border-slate-900 overflow-x-auto whitespace-pre scrollbar-none mt-1 select-all">
                          {compiledGoogleQuery}
                        </div>
                      </div>
                    )}

                    {customError && (
                      <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-500/5 border border-rose-500/15 p-2.5 rounded-lg">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>{customError}</span>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pt-1 border-t border-slate-900/60 mt-2 font-sans">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy('builder_query', compiledGoogleQuery)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                            copiedId === 'builder_query'
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                              : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-300 hover:text-slate-100'
                          }`}
                        >
                          {copiedId === 'builder_query' ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-slate-400" />
                              <span>Copy Full Query</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => launchGoogle(compiledGoogleQuery)}
                          className="px-3 py-1.5 rounded-lg border border-cyan-500/10 bg-cyan-500/5 hover:bg-cyan-500/15 text-cyan-400 font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Launch</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={saveBuilderQueryToWorkspace}
                        className={`px-4 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer border justify-center ${
                          savedSuccess
                            ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                            : 'bg-amber-500 border-amber-500 text-slate-950 hover:bg-amber-400'
                        }`}
                      >
                        {savedSuccess ? (
                          <>
                            <Check className="h-4 w-4 stroke-[3]" />
                            <span>Saved to Workspace!</span>
                          </>
                        ) : (
                          <>
                            <Database className="h-4 w-4" />
                            <span>Save to Workspace</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Dorks Category List */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-slate-500" />
                  </div>
                  <input
                    type="text"
                    className="block w-full pl-9 pr-4 py-2 bg-slate-900/30 border border-slate-900 focus:border-indigo-500/50 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none text-xs transition-all"
                    placeholder="Search predefined categories & dorks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={selectAllGlobal}
                    className="px-3 py-1.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 text-[11px] font-semibold rounded-lg text-slate-300 hover:text-slate-100 transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Sparkles className="h-3 w-3 text-cyan-400" />
                    <span>Select All</span>
                  </button>
                  <button
                    onClick={clearAllGlobal}
                    className="px-3 py-1.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 text-[11px] font-semibold rounded-lg text-slate-300 hover:text-slate-100 transition-all cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="h-3 w-3 text-slate-400" />
                    <span>Clear Selection</span>
                  </button>
                </div>
              </div>

              {/* Loop categories */}
              {categories.map((category) => {
                const categoryDorks = filteredDorks.filter(d => d.category === category.id);
                if (categoryDorks.length === 0) return null;

                const isExpanded = expandedCategories[category.id];
                const activeInCatCount = categoryDorks.filter(d => selectedDorkIds.has(d.id)).length;
                const allSelected = activeInCatCount === categoryDorks.length;
                const CategoryIcon = category.icon;

                return (
                  <div 
                    key={category.id} 
                    className="bg-slate-900/20 rounded-2xl border border-slate-900/90 overflow-hidden transition-all shadow-md"
                  >
                    {/* Category Header */}
                    <div 
                      className={`px-5 py-4 flex items-center justify-between gap-4 select-none border-b border-slate-900/60 ${category.color}`}
                    >
                      <div 
                        onClick={() => toggleExpand(category.id)} 
                        className="flex items-center gap-3 cursor-pointer flex-1"
                      >
                        <CategoryIcon className="h-5 w-5 shrink-0" />
                        <div>
                          <h3 className="text-sm font-semibold text-slate-200 m-0 flex items-center gap-2">
                            {category.name}
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-950/60 border border-slate-800/50 text-slate-400">
                              {activeInCatCount}/{categoryDorks.length} Selected
                            </span>
                          </h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggleCategorySelection(category.id)}
                          className={`px-2 py-1 rounded text-[10px] font-bold border uppercase tracking-wider transition-all cursor-pointer ${
                            allSelected 
                              ? 'bg-slate-950/50 hover:bg-slate-950 text-slate-400 border-slate-800' 
                              : 'bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border-indigo-500/20'
                          }`}
                        >
                          {allSelected ? 'Select None' : 'Select All'}
                        </button>
                        <button 
                          onClick={() => toggleExpand(category.id)}
                          className="p-1 hover:bg-slate-800/40 rounded transition-all text-slate-400 hover:text-slate-200 cursor-pointer"
                        >
                          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Category Items */}
                    {isExpanded && (
                      <div className="divide-y divide-slate-900/50 bg-slate-950/20">
                        {categoryDorks.map((dork) => {
                          const isChecked = selectedDorkIds.has(dork.id);
                          return (
                            <div 
                              key={dork.id}
                              className={`p-4 flex items-start gap-4 transition-colors ${
                                isChecked ? 'bg-slate-900/10' : 'hover:bg-slate-900/5'
                              }`}
                            >
                              <div className="pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => toggleDorkSelection(dork.id)}
                                  className={`h-4.5 w-4.5 rounded border flex items-center justify-center cursor-pointer transition-all ${
                                    isChecked 
                                      ? 'bg-indigo-500 border-indigo-500 text-slate-950' 
                                      : 'border-slate-800 hover:border-slate-600 bg-slate-950'
                                  }`}
                                >
                                  {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                                </button>
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                                  <label 
                                    onClick={() => toggleDorkSelection(dork.id)}
                                    className="text-xs font-semibold text-slate-200 cursor-pointer hover:text-slate-100"
                                  >
                                    {dork.name}
                                  </label>
                                  {dork.category === 'custom' && (
                                    <button
                                      onClick={() => handleRemoveCustomDork(dork.id)}
                                      className="text-slate-600 hover:text-rose-400 p-0.5 rounded transition-all cursor-pointer"
                                      title="Remove Custom Dork"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-400 mt-1 leading-normal">
                                  {dork.description}
                                </p>
                                <div className="mt-2 text-[10px] font-mono text-indigo-400 bg-indigo-950/20 border border-indigo-950/40 rounded px-2.5 py-1.5 overflow-x-auto whitespace-pre select-all scrollbar-none">
                                  {dork.query}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          </div>

          {/* Right Column: Live Output Panel */}
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-22 space-y-4">
            <section className="bg-slate-900/50 backdrop-blur-md border border-slate-900 rounded-2xl shadow-2xl overflow-hidden glow-glow">
              
              {/* Output Header */}
              <div className="p-5 border-b border-slate-900 bg-slate-900/30 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-200 m-0 flex items-center gap-1.5">
                    <Terminal className="h-4.5 w-4.5 text-cyan-400" />
                    <span>Generated Queries</span>
                  </h2>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-mono">{generatedQueries.length} active dorks</p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleCopyAll}
                    disabled={generatedQueries.length === 0}
                    className={`p-2.5 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                      generatedQueries.length === 0
                        ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                        : copiedAll
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : 'bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-300 hover:text-slate-100 hover:border-slate-700'
                    }`}
                    title="Copy All Dorks"
                  >
                    {copiedAll ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </button>
                  
                  <button
                    onClick={launchAll}
                    disabled={generatedQueries.length === 0}
                    className={`p-2.5 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                      generatedQueries.length === 0
                        ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                        : 'bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/20 hover:border-cyan-500/30 text-cyan-400 hover:text-cyan-300'
                    }`}
                    title="Launch All in Google Tabs"
                  >
                    <Play className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Master Copy Button Label */}
              {generatedQueries.length > 0 && (
                <div className="px-5 py-2.5 bg-indigo-500/5 border-b border-slate-900/60 flex items-center justify-between text-[11px] font-medium text-indigo-300">
                  <span>Queries structured for Google Search</span>
                  <button 
                    onClick={handleCopyAll}
                    className="hover:underline flex items-center gap-1 text-[10px] uppercase font-bold cursor-pointer"
                  >
                    {copiedAll ? 'All Copied' : 'Copy All Dorks'}
                  </button>
                </div>
              )}

              {/* Query Output List */}
              <div className="p-4 max-h-[calc(100vh-320px)] overflow-y-auto space-y-3">
                {generatedQueries.length === 0 ? (
                  <div className="py-12 px-4 text-center">
                    <div className="h-12 w-12 rounded-full bg-slate-950 border border-slate-850 flex items-center justify-center mx-auto mb-3.5">
                      <Search className="h-5 w-5 text-slate-600" />
                    </div>
                    <h3 className="text-xs font-semibold text-slate-300 m-0">No Dorks Selected</h3>
                    <p className="text-[10px] text-slate-500 mt-1 max-w-[200px] mx-auto">
                      Select options from the categories on the left to start generating dork queries.
                    </p>
                  </div>
                ) : (
                  generatedQueries.map((q) => {
                    const isCopied = copiedId === q.id;
                    const cleanCategory = categories.find(c => c.id === q.category);
                    return (
                      <div 
                        key={q.id}
                        className="bg-slate-950 border border-slate-900/90 rounded-xl p-3.5 relative group hover:border-slate-800 transition-all"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[10px] font-bold text-slate-300 truncate max-w-[150px]">{q.name}</span>
                          <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded tracking-wide ${
                            q.category === 'configs' ? 'bg-indigo-500/10 text-indigo-400' :
                            q.category === 'databases' ? 'bg-violet-500/10 text-violet-400' :
                            q.category === 'documents' ? 'bg-cyan-500/10 text-cyan-400' :
                            q.category === 'login' ? 'bg-emerald-500/10 text-emerald-400' :
                            q.category === 'indexing' ? 'bg-rose-500/10 text-rose-400' :
                            q.category === 'cloud' ? 'bg-sky-500/10 text-sky-400' :
                            'bg-amber-500/10 text-amber-400'
                          }`}>
                            {cleanCategory?.name.split(' ')[0] || 'Custom'}
                          </span>
                        </div>

                        {/* Monospace Query Box */}
                        <div className="font-mono text-[10.5px] leading-relaxed text-cyan-300/90 bg-slate-900/50 p-2.5 rounded-lg border border-slate-900/40 select-all overflow-x-auto whitespace-pre scrollbar-none mb-3">
                          {q.fullQuery}
                        </div>

                        {/* Query Row Action Buttons */}
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => handleCopy(q.id, q.fullQuery)}
                            className={`py-1.5 px-3 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                              isCopied
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-300 hover:text-slate-100'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5 text-slate-400" />
                                <span>Copy Query</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => launchGoogle(q.fullQuery)}
                            className="py-1.5 px-3 rounded-lg border border-cyan-500/10 bg-cyan-500/5 hover:bg-cyan-500/15 text-cyan-400 font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Launch Dork</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>

        </div>
      </main>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div 
            className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200"
            role="dialog"
            aria-modal="true"
          >
            <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h2 className="text-base font-bold text-slate-200 flex items-center gap-2 m-0">
                <HelpCircle className="h-5 w-5 text-cyan-400" />
                <span>Google Dork Operator Guide</span>
              </h2>
              <button 
                onClick={() => setShowHelp(false)}
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
              >
                <span className="sr-only">Close help</span>
                <ChevronUp className="h-5 w-5 rotate-90" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[70vh] space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Google Search supports custom query syntax to isolate indexes. Use these syntax strings in the Custom Query builder or in Google directly.
              </p>

              <div className="space-y-3">
                {/* Operator Rows */}
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <code className="text-xs font-bold text-indigo-400 bg-indigo-950/20 px-2 py-0.5 rounded font-mono">site:example.com</code>
                    <span className="text-[10px] text-slate-500 font-medium">Domain Filter</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 m-0">Restricts search results strictly to the targeted domain name.</p>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <code className="text-xs font-bold text-cyan-400 bg-cyan-950/20 px-2 py-0.5 rounded font-mono">filetype:env OR ext:sql</code>
                    <span className="text-[10px] text-slate-500 font-medium">Extension / Format</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 m-0">Filters results matching a specific file type extension (e.g., pdf, env, sql, xml, zip).</p>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <code className="text-xs font-bold text-violet-400 bg-violet-950/20 px-2 py-0.5 rounded font-mono">inurl:/wp-admin/</code>
                    <span className="text-[10px] text-slate-500 font-medium">URL Matches</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 m-0">Requires specified string match keywords to appear directly within the page URL path.</p>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <code className="text-xs font-bold text-rose-400 bg-rose-950/20 px-2 py-0.5 rounded font-mono">intitle:&quot;index of&quot;</code>
                    <span className="text-[10px] text-slate-500 font-medium">Title Match</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 m-0">Looks for exact phrase structure occurring inside the page head title element.</p>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <code className="text-xs font-bold text-amber-400 bg-amber-950/20 px-2 py-0.5 rounded font-mono">intext:&quot;credentials&quot;</code>
                    <span className="text-[10px] text-slate-500 font-medium">Body Text Match</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 m-0">Forces Google to return index hits containing exact text values directly within the parsed page body.</p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
              <button 
                onClick={() => setShowHelp(false)}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-slate-300 hover:text-slate-100 rounded-xl text-xs font-semibold cursor-pointer transition-all"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900/60 bg-slate-950/40 py-6 text-center text-[11px] text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="m-0 font-medium">DorkForge OSINT Utilities. No tracking or cookies. Crafted for Security Operations.</p>
          <p className="m-0 font-mono text-[10px]">v1.0.0 &bull; Offline Ready</p>
        </div>
      </footer>

    </div>
  );
}
