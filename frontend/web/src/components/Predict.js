import React, { useState, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUpload, FiCheckCircle, FiAlertTriangle, FiInfo, FiLoader, FiTrash2 } from 'react-icons/fi';
import { FaLeaf } from 'react-icons/fa';

// --- App Configuration ---
const API_URL = "http://localhost:8000/predict";
const COLORS = {
  primary: '#4A5D23',
  secondary: '#C2C5AA',
  background: '#F8F7F2',
  card: '#FFFFFF',
  text: '#3A3D30',
  textLight: '#585d4b',
  error: '#D9534F',
  warning: '#E28413',
  success: '#5CB85C',
};

const diseaseInfo = {
  "Early Blight": "A common fungal disease, typically appearing as small, dark, target-like spots on lower leaves.",
  "Late Blight": "A destructive disease causing pale green, water-soaked spots that can rapidly destroy foliage.",
  "Healthy": "The leaf shows no visible signs of common diseases. Continue to monitor your plants for any changes."
};

// --- Animation Variants ---
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
};


// --- Reusable UI Components ---
const AnimatedBackground = () => (
    <div style={styles.background}>
        {Array.from({ length: 15 }).map((_, i) => (
            <FaLeaf key={i} style={{
                ...styles.leafIcon,
                left: `${Math.random() * 100}vw`,
                fontSize: `${Math.random() * 20 + 15}px`,
                animationDelay: `${Math.random() * 10}s`,
                animationDuration: `${Math.random() * 20 + 15}s`,
            }} />
        ))}
    </div>
);

const InstructionsPanel = () => (
    <motion.div variants={itemVariants}>
        <FiInfo style={styles.sidebarIcon}/>
        <h3 style={styles.sidebarTitle}>How It Works</h3>
        <p style={styles.sidebarText}>1. Click "Upload Image" to select a photo of a potato leaf.</p>
        <p style={styles.sidebarText}>2. Our AI will analyze the image for signs of common diseases.</p>
        <p style={styles.sidebarText}>3. The diagnosis and confidence score will appear here.</p>
        <div style={styles.divider} />
        <h4 style={styles.sidebarSubtitle}>Detectable Diseases:</h4>
        <ul style={styles.diseaseList}>
            <li>Early Blight</li>
            <li>Late Blight</li>
        </ul>
    </motion.div>
);

const ResultPanel = ({ result }) => {
    const isError = !!result.error;
    const isHealthy = !isError && result.class === 'Healthy';
    const resultColor = isError ? COLORS.error : isHealthy ? COLORS.success : COLORS.warning;

    return (
        <motion.div variants={itemVariants} style={{...styles.sidebarContent, borderTop: `4px solid ${resultColor}`}}>
            {isError ? <FiAlertTriangle style={{...styles.sidebarIcon, color: resultColor}}/> : <FiCheckCircle style={{...styles.sidebarIcon, color: resultColor}}/>}
            <h3 style={styles.sidebarTitle}>Analysis Complete</h3>
            {isError ? (
                <p style={styles.sidebarText}>{result.error}</p>
            ) : (
                <>
                    <p style={styles.resultLabel}>Diagnosis:</p>
                    <p style={{...styles.resultValue, color: resultColor}}>{result.class}</p>
                    <p style={styles.resultLabel}>Confidence:</p>
                    <div style={styles.progressBarContainer}>
                        <motion.div
                            style={{...styles.progressBar, backgroundColor: resultColor}}
                            initial={{ width: 0 }}
                            animate={{ width: `${result.confidence * 100}%` }}
                            transition={{ duration: 1, ease: 'circOut' }}
                        />
                    </div>
                    <p style={styles.confidenceText}>{(result.confidence * 100).toFixed(2)}%</p>
                    <div style={styles.divider} />
                    <p style={styles.resultDescription}>{diseaseInfo[result.class]}</p>
                </>
            )}
        </motion.div>
    );
};


// --- Main App Component ---
function Predict() {
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef(null);

    const handleImageChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setSelectedImage(file);
            setPreviewUrl(URL.createObjectURL(file));
            setPrediction(null);
        }
    };

    const handleUploadClick = () => {
        // This reliably opens the file dialog
        fileInputRef.current.click();
    };

    const handleClear = () => {
        setSelectedImage(null);
        setPreviewUrl(null);
        setPrediction(null);
        if(fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSubmit = async () => {
        if (!selectedImage) return;
        setLoading(true);
        setPrediction(null);
        const formData = new FormData();
        formData.append("file", selectedImage);

        try {
            const res = await axios.post(API_URL, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setPrediction(res.data);
        } catch (err) {
            console.error("Prediction error:", err);
            setPrediction({ error: "Prediction failed. Please check the server and try again." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <AnimatedBackground />
            <motion.div style={styles.layoutContainer} variants={containerVariants} initial="hidden" animate="visible">
                {/* Left Column */}
                <motion.div style={styles.mainContent} variants={itemVariants}>
                    <div style={styles.header}>
                        <h1 style={styles.title}>Solanum Scan</h1>
                        <p style={styles.subtitle}>AI-Powered Potato Leaf Disease Detection</p>
                    </div>

                    <div style={styles.imageDisplayArea}>
                        <AnimatePresence mode="wait">
                            {previewUrl ? (
                                <motion.img
                                    key="preview"
                                    src={previewUrl}
                                    alt="Selected leaf"
                                    style={styles.previewImage}
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.9, opacity: 0 }}
                                />
                            ) : (
                                <motion.div key="placeholder" style={styles.placeholder}>
                                    <FaLeaf style={styles.placeholderIcon} />
                                    <p>Your selected image will appear here</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                    />
                    
                    <div style={styles.buttonContainer}>
                        {!selectedImage ? (
                             <motion.button style={styles.button} onClick={handleUploadClick} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                <FiUpload style={{ marginRight: '10px' }} />
                                Upload Image
                            </motion.button>
                        ) : (
                            <>
                                <motion.button style={styles.button} onClick={handleSubmit} disabled={loading} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    {loading ? "Analyzing..." : "Predict Disease"}
                                </motion.button>
                                <motion.button style={{...styles.button, ...styles.clearButton}} onClick={handleClear} disabled={loading} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <FiTrash2 style={{ marginRight: '10px' }} />
                                    Clear
                                </motion.button>
                            </>
                        )}
                    </div>
                </motion.div>

                {/* Right Column */}
                <motion.div style={styles.sidebar} variants={itemVariants}>
                    <AnimatePresence mode="wait">
                        {loading ? (
                            <motion.div key="loader" style={styles.sidebarContent} variants={itemVariants} initial="hidden" animate="visible" exit="hidden">
                                <FiLoader style={{...styles.sidebarIcon, animation: 'spin 1.5s linear infinite'}}/>
                                <h3 style={styles.sidebarTitle}>Analyzing...</h3>
                                <p style={styles.sidebarText}>Please wait while the AI processes the image.</p>
                            </motion.div>
                        ) : prediction ? (
                            <ResultPanel key="result" result={prediction} />
                        ) : (
                            <InstructionsPanel key="instructions" />
                        )}
                    </AnimatePresence>
                </motion.div>
            </motion.div>
            <style>{`@keyframes spin { 100% { transform: rotate(360deg); } } @keyframes animate { 0%{ transform: translateY(0) rotate(0deg); opacity: 1; } 100%{ transform: translateY(-120vh) rotate(720deg); opacity: 0; } }`}</style>
        </div>
    );
}


// --- Styles ---
const styles = {
    page: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: COLORS.background,
        padding: '2rem',
        fontFamily: "'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
        color: COLORS.text,
    },
    background: {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        overflow: 'hidden',
    },
    leafIcon: {
        position: 'absolute',
        display: 'block',
        listStyle: 'none',
        color: 'rgba(74, 93, 35, 0.1)',
        animation: 'animate 25s linear infinite',
        bottom: '-150px',
    },
    layoutContainer: {
        display: 'flex',
        flexDirection: 'row',
        gap: '2rem',
        width: '100%',
        maxWidth: '1200px',
        height: '85vh',
        maxHeight: '750px',
        zIndex: 1,
    },
    mainContent: {
        flex: 2,
        backgroundColor: COLORS.card,
        borderRadius: '20px',
        padding: '2.5rem',
        boxShadow: '0 15px 40px rgba(0, 0, 0, 0.08)',
        display: 'flex',
        flexDirection: 'column',
    },
    header: {
        textAlign: 'left',
        marginBottom: '1rem',
    },
    title: {
        color: COLORS.primary,
        fontSize: '2.75rem',
        fontWeight: 'bold',
        margin: '0',
    },
    subtitle: {
        color: COLORS.textLight,
        fontSize: '1.2rem',
        marginTop: '0.25rem',
    },
    imageDisplayArea: {
        flexGrow: 1,
        width: '100%',
        backgroundColor: '#f0f0f0',
        borderRadius: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '1.5rem',
        overflow: 'hidden',
    },
    previewImage: {
        width: '100%',
        height: '100%',
        objectFit: 'contain',
    },
    placeholder: {
        textAlign: 'center',
        color: COLORS.textLight,
    },
    placeholderIcon: {
        fontSize: '5rem',
        color: '#d0d0d0',
        marginBottom: '1rem',
    },
    buttonContainer: {
        display: 'flex',
        gap: '1rem',
        marginTop: 'auto',
    },
    button: {
        flex: 1,
        padding: '1rem 1.5rem',
        borderRadius: '12px',
        border: 'none',
        fontSize: '1rem',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s ease-in-out',
        backgroundColor: COLORS.primary,
        color: 'white',
    },
    clearButton: {
        backgroundColor: '#e0e0e0',
        color: '#333',
    },
    sidebar: {
        flex: 1,
        backgroundColor: COLORS.card,
        borderRadius: '20px',
        padding: '2.5rem',
        boxShadow: '0 15px 40px rgba(0, 0, 0, 0.08)',
        display: 'flex',
        flexDirection: 'column',
    },
    sidebarContent: {
        textAlign: 'left',
        color: COLORS.text,
        borderTop: `4px solid ${COLORS.secondary}`,
        paddingTop: '1.5rem',
    },
    sidebarIcon: {
        fontSize: '2.5rem',
        color: COLORS.primary,
        marginBottom: '1rem',
    },
    sidebarTitle: {
        fontSize: '1.5rem',
        fontWeight: 'bold',
        margin: '0 0 1rem 0',
    },
    sidebarSubtitle: {
        fontSize: '1rem',
        fontWeight: 'bold',
        color: COLORS.primary,
        margin: '1.5rem 0 0.5rem 0',
    },
    sidebarText: {
        fontSize: '0.95rem',
        lineHeight: 1.6,
        color: COLORS.textLight,
        margin: '0 0 0.75rem 0',
    },
    diseaseList: {
        paddingLeft: '20px',
        margin: 0,
        color: COLORS.textLight,
        fontSize: '0.95rem',
    },
    divider: {
        height: '1px',
        backgroundColor: '#e0e0e0',
        margin: '1.5rem 0',
    },
    resultLabel: {
        fontSize: '0.9rem',
        color: COLORS.textLight,
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        marginBottom: '0.25rem'
    },
    resultValue: {
        fontSize: '1.75rem',
        fontWeight: 'bold',
        marginBottom: '1rem'
    },
    resultDescription: {
        fontSize: '0.95rem',
        lineHeight: 1.6,
        color: COLORS.textLight,
        fontStyle: 'italic',
    },
    progressBarContainer: {
        height: '10px',
        width: '100%',
        backgroundColor: '#e9e9e9',
        borderRadius: '5px',
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        borderRadius: '5px',
    },
    confidenceText: {
        fontSize: '0.9rem',
        textAlign: 'right',
        color: COLORS.textLight,
        marginTop: '0.5rem'
    },
};

export default Predict;
