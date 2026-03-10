import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Bug, Play, RefreshCw, ChevronRight, AlertCircle, CheckCircle2, Copy, Info } from 'lucide-react';
import Markdown from 'react-markdown';
import { explainPythonError } from './services/gemini';

export default function App() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [explanation, setExplanation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'input' | 'result' | 'library'>('input');

  const commonErrors = [
    {
      name: 'SyntaxError',
      explanation: 'Python cannot parse your code because it violates the language rules.',
      scenario: 'Forgetting a colon at the end of an if statement or loop.',
      example: 'if x > 5\n    print(x)',
      fix: 'Add the missing colon: if x > 5:'
    },
    {
      name: 'TypeError',
      explanation: 'An operation is applied to an object of an inappropriate type.',
      scenario: 'Trying to add a string and an integer together.',
      example: '"Age: " + 25',
      fix: 'Convert the integer to a string: "Age: " + str(25)'
    },
    {
      name: 'NameError',
      explanation: 'A local or global name is not found.',
      scenario: 'Using a variable before it has been defined or misspelling a variable name.',
      example: 'print(my_variable) # where my_variable is not defined',
      fix: 'Ensure the variable is defined before use: my_variable = 10'
    },
    {
      name: 'IndexError',
      explanation: 'A sequence subscript is out of range.',
      scenario: 'Trying to access the 5th element of a list that only has 3 elements.',
      example: 'my_list = [1, 2, 3]\nprint(my_list[5])',
      fix: 'Check the length of the list first: if len(my_list) > 5:'
    },
    {
      name: 'KeyError',
      explanation: 'A dictionary key is not found in the set of existing keys.',
      scenario: 'Accessing a key that doesn\'t exist in a dictionary.',
      example: 'my_dict = {"a": 1}\nprint(my_dict["b"])',
      fix: 'Use the .get() method: my_dict.get("b", "default_value")'
    },
    {
      name: 'IndentationError',
      explanation: 'Incorrect indentation in your code blocks.',
      scenario: 'Mixing tabs and spaces or inconsistent spacing in a loop.',
      example: 'def my_func():\nprint("Hello")',
      fix: 'Ensure all lines in the block have the same indentation level.'
    }
  ];

  const handleAnalyze = async () => {
    if (!code.trim() && !error.trim()) return;
    
    setIsLoading(true);
    setActiveTab('result');
    try {
      const result = await explainPythonError(code, error);
      setExplanation(result);
    } catch (err) {
      setExplanation("Failed to analyze. Please check your input and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setCode('');
    setError('');
    setExplanation('');
    setActiveTab('input');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-[#141414] p-6 flex justify-between items-center bg-[#E4E3E0] sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#141414] text-[#E4E3E0] rounded">
            <Terminal size={24} />
          </div>
          <div>
            <h1 className="font-mono text-xl font-bold tracking-tighter uppercase">PyDebug Assistant</h1>
            <p className="text-[11px] font-serif italic opacity-60 uppercase tracking-wider">Python Error Explainer v1.0</p>
          </div>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-2 px-4 py-2 border border-[#141414] text-xs font-mono transition-colors ${activeTab === 'library' ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-[#141414]/10'}`}
          >
            <Info size={14} />
            ERROR_LIBRARY
          </button>
          <button 
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 border border-[#141414] text-xs font-mono hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors"
          >
            <RefreshCw size={14} />
            RESET
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row">
        {/* Left Side: Input Panel */}
        <div className={`flex-1 border-r border-[#141414] flex flex-col ${activeTab === 'result' || activeTab === 'library' ? 'hidden lg:flex' : 'flex'}`}>
          <div className="p-4 border-b border-[#141414] flex justify-between items-center bg-[#D9D8D5]">
            <span className="text-[11px] font-serif italic opacity-50 uppercase tracking-widest">01 / Input_Source</span>
            <div className="flex gap-2">
              <div className="w-2 h-2 rounded-full bg-[#141414]/20" />
              <div className="w-2 h-2 rounded-full bg-[#141414]/20" />
              <div className="w-2 h-2 rounded-full bg-[#141414]/20" />
            </div>
          </div>
          
          <div className="flex-1 flex flex-col p-6 gap-6 overflow-y-auto">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono font-bold uppercase tracking-widest flex items-center gap-2">
                <ChevronRight size={12} /> Python Code
              </label>
              <div className="relative group">
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="# Paste your Python code here..."
                  className="w-full h-64 p-4 bg-white border border-[#141414] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#141414]/10 resize-none"
                />
                <button 
                  onClick={() => copyToClipboard(code)}
                  className="absolute top-2 right-2 p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#E4E3E0]"
                >
                  <Copy size={14} />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono font-bold uppercase tracking-widest flex items-center gap-2 text-red-600">
                <AlertCircle size={12} /> Error Message / Traceback
              </label>
              <textarea
                value={error}
                onChange={(e) => setError(e.target.value)}
                placeholder="Traceback (most recent call last): ..."
                className="w-full h-48 p-4 bg-white border border-[#141414] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-red-600/10 resize-none text-red-900"
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={isLoading || (!code.trim() && !error.trim())}
              className="mt-auto w-full py-4 bg-[#141414] text-[#E4E3E0] font-mono font-bold text-sm flex items-center justify-center gap-3 hover:bg-[#141414]/90 disabled:opacity-50 disabled:cursor-not-allowed group transition-all"
            >
              {isLoading ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : (
                <>
                  <Play size={18} className="group-hover:translate-x-1 transition-transform" />
                  ANALYZE_ERROR
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Side: Results or Library Panel */}
        <div className={`flex-1 flex flex-col bg-white ${activeTab === 'input' ? 'hidden lg:flex' : 'flex'}`}>
          <div className="p-4 border-b border-[#141414] flex justify-between items-center bg-[#F5F5F3]">
            <span className="text-[11px] font-serif italic opacity-50 uppercase tracking-widest">
              {activeTab === 'library' ? '03 / Error_Library' : '02 / Analysis_Output'}
            </span>
            {(activeTab === 'result' || activeTab === 'library') && (
              <button 
                onClick={() => setActiveTab('input')}
                className="lg:hidden text-[10px] font-mono font-bold border border-[#141414] px-2 py-1"
              >
                BACK_TO_INPUT
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              {activeTab === 'library' ? (
                <motion.div
                  key="library"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-8"
                >
                  <h2 className="text-2xl font-bold font-mono tracking-tight border-b-4 border-[#141414] pb-2 mb-8 uppercase inline-block">
                    Common Python Errors
                  </h2>
                  <div className="grid gap-8">
                    {commonErrors.map((err, idx) => (
                      <div key={idx} className="border border-[#141414] p-6 hover:shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] transition-all group">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-xl font-bold font-mono uppercase underline decoration-[#141414] decoration-4 underline-offset-8">
                            {err.name}
                          </h3>
                          <span className="text-[10px] font-mono opacity-30">ERR_CODE_{idx.toString().padStart(2, '0')}</span>
                        </div>
                        <div className="grid lg:grid-cols-2 gap-6 mt-6">
                          <div>
                            <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest opacity-50 mb-2">Explanation</h4>
                            <p className="text-sm leading-relaxed text-[#444]">{err.explanation}</p>
                            
                            <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest opacity-50 mt-4 mb-2">Common Scenario</h4>
                            <p className="text-sm leading-relaxed text-[#444] italic font-serif">{err.scenario}</p>
                          </div>
                          <div className="bg-[#141414] p-4 rounded">
                            <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#E4E3E0]/50 mb-2">Example & Fix</h4>
                            <pre className="text-[11px] font-mono text-red-400 mb-2"># The Problem{"\n"}{err.example}</pre>
                            <div className="h-px bg-[#E4E3E0]/10 my-2" />
                            <pre className="text-[11px] font-mono text-green-400"># The Fix{"\n"}{err.fix}</pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : !explanation && !isLoading ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center opacity-30"
                >
                  <Bug size={64} strokeWidth={1} />
                  <p className="mt-4 font-serif italic">Waiting for input analysis...</p>
                </motion.div>
              ) : isLoading ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center"
                >
                  <div className="w-12 h-12 border-2 border-[#141414] border-t-transparent rounded-full animate-spin mb-4" />
                  <p className="font-mono text-sm animate-pulse">DECODING_TRACEBACK...</p>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="prose prose-sm max-w-none font-sans"
                >
                  <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded flex items-start gap-3">
                    <CheckCircle2 className="text-green-600 mt-1" size={18} />
                    <div>
                      <h3 className="text-green-900 font-bold m-0">Analysis Complete</h3>
                      <p className="text-green-700 text-xs m-0">AI has identified the potential issues in your code.</p>
                    </div>
                  </div>
                  
                  <div className="markdown-body">
                    <Markdown
                      components={{
                        code({ node, inline, className, children, ...props }: any) {
                          const match = /language-(\w+)/.exec(className || '');
                          return !inline ? (
                            <div className="relative group my-4">
                              <pre className="p-4 bg-[#141414] text-[#E4E3E0] rounded overflow-x-auto font-mono text-xs leading-relaxed">
                                <code className={className} {...props}>
                                  {children}
                                </code>
                              </pre>
                              <button 
                                onClick={() => copyToClipboard(String(children))}
                                className="absolute top-2 right-2 p-1 text-[#E4E3E0]/50 hover:text-[#E4E3E0] transition-colors"
                              >
                                <Copy size={12} />
                              </button>
                            </div>
                          ) : (
                            <code className="px-1 py-0.5 bg-[#141414]/10 rounded font-mono text-xs" {...props}>
                              {children}
                            </code>
                          );
                        },
                        h1: ({children}) => <h1 className="text-2xl font-bold font-mono tracking-tight border-b border-[#141414] pb-2 mb-4 uppercase">{children}</h1>,
                        h2: ({children}) => <h2 className="text-lg font-bold font-mono tracking-tight mt-8 mb-3 uppercase flex items-center gap-2"><Info size={16} /> {children}</h2>,
                        h3: ({children}) => <h3 className="text-md font-bold font-mono tracking-tight mt-6 mb-2 uppercase">{children}</h3>,
                        p: ({children}) => <p className="text-sm leading-relaxed mb-4 text-[#444]">{children}</p>,
                        ul: ({children}) => <ul className="list-disc pl-5 mb-4 space-y-2">{children}</ul>,
                        li: ({children}) => <li className="text-sm text-[#444]">{children}</li>,
                      }}
                    >
                      {explanation}
                    </Markdown>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer Status Bar */}
      <footer className="border-t border-[#141414] px-6 py-2 bg-[#141414] text-[#E4E3E0] flex justify-between items-center text-[10px] font-mono">
        <div className="flex gap-6">
          <span className="flex items-center gap-2 text-green-400">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            SYSTEM_READY
          </span>
          <span className="flex items-center gap-2 text-blue-400">
            <RefreshCw size={10} className="animate-spin" />
            FAST_MODE_ACTIVE
          </span>
          <span className="opacity-50">UTF-8</span>
          <span className="opacity-50">PYTHON_3.X</span>
        </div>
        <div className="flex gap-4 opacity-50">
          <span>{code.length} CHARS</span>
          <span>{code.split('\n').length} LINES</span>
        </div>
      </footer>
    </div>
  );
}
