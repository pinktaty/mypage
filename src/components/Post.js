import { useContext, useState } from "react";
import { useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from 'remark-gfm';
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter/dist/esm/index';
import { duotoneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { LanguageContext } from "../utils/LanguageContext";
import { getPostBySlug } from "../utils/posts";
import NotFound from './NotFound';

function Post() {
    // Obtain slug from URL
    const { slug } = useParams();

    // State for the lightbox
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState(0);
    const [images, setImages] = useState([]);

    const { languageData } = useContext(LanguageContext);
    const postNames = languageData.blog.posts;
    const language= languageData.definition;
    const post = getPostBySlug(language, slug, postNames);

    if (!post) return <NotFound />;

    const openLightbox = (src, alt) => {
        const imgArray = [{
            src: src,
            title: alt || '',
            description: alt || ''
        }];
        setImages(imgArray);
        setLightboxIndex(0);
        setLightboxOpen(true);
    };

    return (
        <div className="container mx-auto mt-8 px-8 max-w-4xl pb-10">
            <article className="text-white">
                <h1 className="text-2xl font-press-start mb-2">{post.title}</h1>
                <p className="text-gray-400 mb-8">
                    {post.date} {post.author && `• ${post.author}`}
                </p>

                <div className="markdown-content text-gray-200">
                    <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                            // Code
                            code(props) {
                                const {node, inline, className, children, ...rest} = props;
                                const match = /language-(\w+)/.exec(className || '');
                                return !inline && match ? (
                                    <SyntaxHighlighter
                                        style={duotoneDark}
                                        language={match[1]}
                                        PreTag="div"
                                        {...rest}
                                    >
                                        {String(children).replace(/\n$/, '')}
                                    </SyntaxHighlighter>
                                ) : (
                                    <code className="bg-gray-800 px-1.5 py-0.5 rounded text-sm" {...rest}>
                                        {children}
                                    </code>
                                );
                            },
                            // Paragraphs
                            p(props) {
                                const {children} = props;
                                return <p className="mb-6 leading-7">{children}</p>;
                            },
                            // Headings
                            h1(props) {
                                const {children} = props;
                                return <h1 className="text-3xl font-bold mt-8 mb-4">{children}</h1>;
                            },
                            h2(props) {
                                const {children} = props;
                                return (
                                    <h2 className="text-2xl font-bold text-white mt-12 pt-8 mb-4 border-t border-gray-800 first:mt-0 first:pt-0 first:border-t-0">
                                        {children}
                                    </h2>
                                );
                            },
                            h3(props) {
                                const {children} = props;
                                return <h3 className="text-xl font-bold text-white mt-8 mb-3">{children}</h3>;
                            },
                            // Lists
                            ul(props) {
                                const {children} = props;
                                return <ul className="list-disc list-inside mb-4 space-y-2">{children}</ul>;
                            },
                            ol(props) {
                                const {children} = props;
                                return <ol className="list-decimal list-inside mb-4 space-y-2">{children}</ol>;
                            },
                            // Links
                            a(props) {
                                const {children, href} = props;
                                return (<a
                                        href={href}
                                        className="text-white underline decoration-gray-500 underline-offset-4 hover:decoration-white transition-colors break-words"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {children}
                                    </a>
                                )
                                    ;
                            },
                            // Bold
                            strong(props) {
                                const {children} = props;
                                return <strong className="font-bold text-white">{children}</strong>;
                            },
                            // Italic
                            em(props) {
                                const {children} = props;
                                return <em className="italic text-gray-300">{children}</em>;
                            },
                            // Blockquotes
                            blockquote(props) {
                                const {children} = props;
                                return (
                                    <blockquote className="border-l-4 border-blue-500 pl-4 italic text-gray-400 my-4">
                                        {children}
                                    </blockquote>
                                );
                            },
                            // Images
                            img(props) {
                                const {src, alt} = props;
                                return (
                                    <img
                                        src={src}
                                        alt={alt || 'Blog image'}
                                        className="max-w-full h-auto rounded-lg my-6 shadow-lg border border-gray-700 cursor-pointer hover:opacity-90 transition-opacity"
                                        onClick={() => openLightbox(src, alt)}
                                    />
                                );
                            },
                            // Tables
                            table({node, ...props}) {
                                return (
                                    <div className="my-6 mx-2 overflow-x-auto border border-gray-700">
                                        <table className="w-full border-collapse text-sm" {...props} />
                                    </div>
                                );
                            },
                            th({...props}) {
                                return (
                                    <th className="border-r border-gray-700 px-4 py-3 text-left last:border-r-0" {...props}/>
                                );
                            },
                            td({...props}) {
                                return (
                                    <td className="border-r border-gray-700 px-4 py-3 text-gray-300 last:border-r-0" {...props}/>
                                );
                            },
                        }}
                    >
                        {post.content}
                    </ReactMarkdown>
                </div>
            </article>

            <Lightbox
                open={lightboxOpen}
                close={() => setLightboxOpen(false)}
                slides={images}
                index={lightboxIndex}
            />
        </div>
    );
}

export default Post;