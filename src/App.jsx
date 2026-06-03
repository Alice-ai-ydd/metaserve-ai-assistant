import { useState } from 'react';
import { searchDatasets, getDatasetDetail, summarizeDataset, openCellxgene } from './services/api';

function App() {
  const [inputValue, setInputValue] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [summary, setSummary] = useState('');

  const handleSearch = async (text = inputValue) => {
    const query = text.trim();
    if (!query) return;

    setLoading(true);
    setSearchResults([]);
    setSelectedDataset(null);
    setSummary('');

    try {
      const data = await searchDatasets(query);
      setSearchResults(data.datasets || []);
    } catch (error) {
      console.error('搜索失败', error);
      alert('搜索失败，请检查后端是否启动');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = async (datasetId) => {
    setLoading(true);
    try {
      const detail = await getDatasetDetail(datasetId);
      setSelectedDataset(detail);
    } catch (error) {
      console.error('获取详情失败', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSummarize = async (datasetId) => {
    setLoading(true);
    try {
      const result = await summarizeDataset(datasetId);
      setSummary(result.summary);
    } catch (error) {
      console.error('摘要失败', error);
      setSummary('无法生成摘要，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCellxgene = (fileId) => {
    openCellxgene(fileId)
      .then(result => {
        if (result.url) {
          window.open(result.url, '_blank');
        } else {
          alert('无法启动可视化，请检查后端配置');
        }
      })
      .catch(err => alert('可视化启动失败'));
  };

  const handleExampleClick = (text) => {
    if (text === 'Open h5ad in Cellxgene') {
      const fileId = window.prompt('请输入要可视化的文件ID:', 'demo.h5ad');
      if (fileId) handleOpenCellxgene(fileId);
      return;
    }
    setInputValue(text);
    handleSearch(text);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center px-6 py-12 text-[#374151] transition-colors">
      {/* 顶部标题区域 */}
      <div className="text-center mb-6">
        <h1 className="text-2xl md:text-3xl font-semibold text-gray-800 mb-2">
          MetaServe AI Research Assistant
        </h1>
        <p className="text-base text-gray-500 mb-6">
          Find, Understand and Visualize Scientific Data
        </p>
      </div>

      {/* 搜索输入区域 */}
      <div className="w-full max-w-4xl mb-6">
        <div className="flex gap-2 bg-white p-2 rounded-lg shadow-sm border border-gray-300">
          <textarea
            rows="2"
            className="flex-1 p-3 bg-transparent focus:outline-none resize-none text-base rounded-lg border-gray-300 focus:ring-1 focus:ring-blue-500"
            placeholder="Ask me anything about your data..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSearch())}
          />
          <button
            onClick={() => handleSearch()}
            disabled={loading || !inputValue.trim()}
            className="px-6 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors duration-200 font-medium disabled:bg-gray-100 disabled:text-gray-400 border border-blue-100"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </div>

      {/* 示例按钮区域 */}
      <div className="flex flex-wrap justify-center gap-2 max-w-4xl mb-10">
        <button onClick={() => handleExampleClick('Find tumor RNA-seq datasets')} className="px-3 py-1.5 text-xs sm:text-sm bg-white border border-gray-300 rounded-full hover:bg-gray-50 text-gray-600 transition-colors shadow-sm">
          Example 1: Find tumor RNA-seq datasets
        </button>
        <button onClick={() => handleExampleClick('Summarize this dataset')} className="px-3 py-1.5 text-xs sm:text-sm bg-white border border-gray-300 rounded-full hover:bg-gray-50 text-gray-600 transition-colors shadow-sm">
          Example 2: Summarize this dataset
        </button>
        <button onClick={() => handleExampleClick('Open h5ad in Cellxgene')} className="px-3 py-1.5 text-xs sm:text-sm bg-white border border-gray-300 rounded-full hover:bg-gray-50 text-gray-600 transition-colors shadow-sm">
          Example 3: Open h5ad in Cellxgene
        </button>
      </div>

      {/* 主展示区域：搜索结果 或 欢迎卡片 */}
      <div className="w-full max-w-4xl">
        {searchResults.length > 0 ? (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-800 mb-3 px-1">Search Results</h2>
            <div className="grid gap-3">
              {searchResults.map((ds) => (
                <div key={ds.id} className="border border-gray-200 rounded-lg p-3 bg-white shadow-sm hover:shadow transition-shadow">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-base font-medium text-gray-900 mb-1">{ds.name}</h3>
                      <div className="flex gap-3 text-xs text-gray-500 mb-2">
                        <span><span className="font-medium text-gray-700">Species:</span> {ds.species || 'Unknown'}</span>
                        <span><span className="font-medium text-gray-700">Size:</span> {ds.file_size || '-'}</span>
                      </div>
                      {ds.description && <p className="text-sm text-gray-600 leading-relaxed mb-3 line-clamp-2">{ds.description}</p>}
                      <div className="flex flex-wrap gap-1">
                        {ds.tags?.map(tag => <span key={tag} className="bg-gray-50 text-gray-600 px-2 py-0.5 rounded-full text-[10px] font-medium border border-gray-200">{tag}</span>)}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button onClick={() => handleViewDetail(ds.id)} className="px-3 py-1 text-blue-600 text-xs font-medium hover:bg-blue-50 rounded transition-colors border border-transparent hover:border-blue-100">Details</button>
                      <button onClick={() => handleSummarize(ds.id)} className="px-3 py-1 text-green-600 text-xs font-medium hover:bg-green-50 rounded transition-colors border border-transparent hover:border-green-100">Summarize</button>
                      <button onClick={() => handleOpenCellxgene(ds.file_id || ds.id)} className="px-3 py-1 text-purple-600 text-xs font-medium hover:bg-purple-50 rounded transition-colors border border-transparent hover:border-purple-100">Visualize</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : !loading && (
          <div className="mt-2">
            <h2 className="text-xl font-semibold text-center text-gray-800 mb-6">How can I help you today?</h2>
            <div className="grid grid-cols-2 gap-3 max-w-4xl mx-auto">
              <div onClick={() => handleExampleClick('Find tumor RNA-seq datasets')} className="group p-3 rounded-lg bg-white shadow-sm hover:shadow border border-gray-200 cursor-pointer transition-colors text-center">
                <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">🔍</div>
                <h3 className="text-sm font-medium text-gray-900 mb-1">Search Datasets</h3>
                <p className="text-xs text-gray-500">Find single-cell RNA-seq data from your lab's repository</p>
              </div>
              <div onClick={() => handleExampleClick('Summarize this dataset')} className="group p-3 rounded-lg bg-white shadow-sm hover:shadow border border-gray-200 cursor-pointer transition-colors text-center">
                <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">📄</div>
                <h3 className="text-sm font-medium text-gray-900 mb-1">Understand Data</h3>
                <p className="text-xs text-gray-500">Automatically generate comprehensive summaries of any dataset</p>
              </div>
              <div onClick={() => handleExampleClick('Open h5ad in Cellxgene')} className="group p-3 rounded-lg bg-white shadow-sm hover:shadow border border-gray-200 cursor-pointer transition-colors text-center">
                <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">📊</div>
                <h3 className="text-sm font-medium text-gray-900 mb-1">Visualize Data</h3>
                <p className="text-xs text-gray-500">Explore and interact with your data in Cellxgene wrapper</p>
              </div>
              <div onClick={() => alert('Metadata analysis feature is coming soon!')} className="group p-3 rounded-lg bg-white shadow-sm hover:shadow border border-gray-200 cursor-pointer transition-colors text-center">
                <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">📈</div>
                <h3 className="text-sm font-medium text-gray-900 mb-1">Metadata Analysis</h3>
                <p className="text-xs text-gray-500">View overall statistics and distributions of your research data</p>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-8 h-8 border-3 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-3"></div>
            <p className="text-sm text-gray-500 font-medium">Processing your request...</p>
          </div>
        )}

        {summary && (
          <div className="mt-6 bg-blue-50 border border-blue-100 p-3 rounded-lg shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">✨</span>
              <h3 className="font-semibold text-blue-900 text-sm">AI Summary</h3>
            </div>
            <p className="text-blue-800 leading-relaxed text-sm">{summary}</p>
          </div>
        )}
        
        {selectedDataset && !summary && (
          <div className="mt-6 bg-white border border-gray-200 p-3 rounded-lg shadow-sm">
            <h3 className="font-semibold text-gray-900 text-sm mb-3 border-b pb-2">Dataset Details</h3>
            <div className="space-y-2 text-sm">
              <p><span className="font-medium text-gray-700">Name:</span> {selectedDataset.name}</p>
              <p><span className="font-medium text-gray-700">Species:</span> {selectedDataset.species}</p>
              <p><span className="font-medium text-gray-700">Description:</span> {selectedDataset.description || 'No description available.'}</p>
            </div>
          </div>
        )}
      </div>
      
      {/* 页脚提示 */}
      <div className="mt-10 text-gray-400 text-[10px]">
        MetaServe AI Research Assistant. Built for scientific data exploration.
      </div>
    </div>
  );
}

export default App;
