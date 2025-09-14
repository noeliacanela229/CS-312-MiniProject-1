const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory storage for blog posts
let posts = [];
let nextId = 1;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Helper function to format date
const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// Routes

// Home page - Display all posts
app.get('/', (req, res) => {
    const { category } = req.query;
    let filteredPosts = posts;
    
    if (category && category !== 'all') {
        filteredPosts = posts.filter(post => post.category === category);
    }
    
    // Get unique categories for filter dropdown
    const categories = [...new Set(posts.map(post => post.category))];
    
    res.render('index', { 
        posts: filteredPosts, 
        formatDate,
        categories,
        selectedCategory: category || 'all'
    });
});

// Create new post - GET (show form)
app.get('/create', (req, res) => {
    res.render('create');
});

// Create new post - POST (handle form submission)
app.post('/create', (req, res) => {
    const { title, content, author, category } = req.body;
    
    if (!title || !content || !author) {
        return res.render('create', { 
            error: 'Please fill in all required fields',
            formData: req.body
        });
    }
    
    const newPost = {
        id: nextId++,
        title: title.trim(),
        content: content.trim(),
        author: author.trim(),
        category: category || 'General',
        createdAt: new Date(),
        updatedAt: new Date()
    };
    
    posts.unshift(newPost); // Add to beginning of array
    res.redirect('/');
});

// Edit post - GET (show edit form)
app.get('/edit/:id', (req, res) => {
    const postId = parseInt(req.params.id);
    const post = posts.find(p => p.id === postId);
    
    if (!post) {
        return res.redirect('/');
    }
    
    res.render('edit', { post });
});

// Edit post - POST (handle form submission)
app.post('/edit/:id', (req, res) => {
    const postId = parseInt(req.params.id);
    const { title, content, author, category } = req.body;
    const postIndex = posts.findIndex(p => p.id === postId);
    
    if (postIndex === -1) {
        return res.redirect('/');
    }
    
    if (!title || !content || !author) {
        const post = posts[postIndex];
        return res.render('edit', { 
            post,
            error: 'Please fill in all required fields'
        });
    }
    
    // Update the post
    posts[postIndex] = {
        ...posts[postIndex],
        title: title.trim(),
        content: content.trim(),
        author: author.trim(),
        category: category || 'General',
        updatedAt: new Date()
    };
    
    res.redirect('/');
});

// Delete post
app.post('/delete/:id', (req, res) => {
    const postId = parseInt(req.params.id);
    posts = posts.filter(p => p.id !== postId);
    res.redirect('/');
});

// View individual post
app.get('/post/:id', (req, res) => {
    const postId = parseInt(req.params.id);
    const post = posts.find(p => p.id === postId);
    
    if (!post) {
        return res.redirect('/');
    }
    
    res.render('post', { post, formatDate });
});

// 404 handler
app.use((req, res) => {
    res.status(404).render('404');
});

// Start server
app.listen(PORT, () => {
    console.log(`Blog app listening at http://localhost:${PORT}`);
    console.log('Press Ctrl+C to quit.');
    
    // Add some sample data for testing
    if (posts.length === 0) {
        posts.push(
            {
                id: nextId++,
                title: "Welcome to my blog!",
                content: "This is my first blog post. This is where you can create, edit, and delete posts using this simple application. The app is built with Node.js, Express, and EJS templating engine.",
                author: "Blog Admin",
                category: "General",
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: nextId++,
                title: "Getting Started with Node.js",
                content: "Node.js is a powerful JavaScript runtime built on Chrome's V8 JavaScript engine. It allows you to run JavaScript on the server side, making it perfect for building web applications like this blog!",
                author: "Tech Writer",
                category: "Tech",
                createdAt: new Date(Date.now() - 86400000), // Yesterday
                updatedAt: new Date(Date.now() - 86400000)
            }
        );
    }
});