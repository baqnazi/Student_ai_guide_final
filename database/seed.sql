-- The original catalogue. Re-running this file keeps existing records.
INSERT INTO tools (name, category, kind, description, url, image) VALUES
    ('ChatGPT', 'chat-tools', 'AI chat', 'Explains topics and helps you make a plan or a first draft.', 'https://chatgpt.com/', 'images/chatgpt.png'),
    ('Gemini', 'chat-tools', 'AI chat', 'Ask questions, explore ideas, and work with your study notes.', 'https://gemini.google.com/', 'images/gemini.png'),
    ('Claude', 'chat-tools', 'AI chat', 'Helps you read long texts and understand documents.', 'https://claude.ai/', 'images/claude.png'),
    ('DeepSeek', 'chat-tools', 'AI chat', 'A chat tool for questions, clear explanations, and coding help.', 'https://www.deepseek.com/', 'images/deepseek.png'),
    ('Grok', 'chat-tools', 'AI chat', 'A chat tool for ideas and answers to your questions.', 'https://grok.com/', 'images/grok.png'),
    ('NotebookLM', 'study-tools', 'Study notes', 'Uses your uploaded sources to help you make notes and find answers.', 'https://notebooklm.google.com/', 'images/notebooklm.png'),
    ('Perplexity', 'study-tools', 'Search', 'Finds answers and shows sources you can read and check.', 'https://www.perplexity.ai/', 'images/perplexity.png'),
    ('Gamma', 'writing-tools', 'Presentations', 'Helps you plan and make a first draft of a presentation.', 'https://gamma.app/', 'images/gamma.jpg'),
    ('Canva', 'writing-tools', 'Design', 'Templates for presentations, posters, and class projects.', 'https://www.canva.com/', 'images/canva.jpg'),
    ('DeepL Write', 'writing-tools', 'Writing', 'Helps make your writing clearer and easier to read.', 'https://www.deepl.com/write', 'images/deepl-write.png'),
    ('GitHub Copilot', 'coding-tools', 'Coding', 'Suggests code and helps you understand common errors.', 'https://github.com/features/copilot', 'images/github-copilot.png'),
    ('Adobe Firefly', 'writing-tools', 'Images', 'Make and edit images for class projects.', 'https://firefly.adobe.com/', 'images/adobe-firefly.png')
ON CONFLICT (url) DO NOTHING;
