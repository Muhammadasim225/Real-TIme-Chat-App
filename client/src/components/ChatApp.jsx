import React, { useRef, useState } from "react";
import Group1 from "../assets/images/Group 1.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// Import the specific icon(s) you want to use
import {
  faPhone,
  faVideo,
  faUpload,
  faEllipsis,
  faPlus,
  faImage,
  faXmark,
  faAngleLeft
} from "@fortawesome/free-solid-svg-icons";
import { faFaceSmile } from "@fortawesome/free-regular-svg-icons";
import { useAuth } from "./context/Authcontext";
import { IoMdSend } from "react-icons/io";
import userConversation from "./Zustand/userConversation";
import laptop from "../assets/images/laptop.png";
import axios from "axios";
import { useEffect } from "react";
import { useSocketContext } from "../Context/socketContext";
import notify from "../assets/notify.mp3";
import background from "../assets/images/abstract-background.jpeg";
import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";
import { useVisibleChat } from "./context/VisibleChat";


const ChatApp = () => {
 // Track current location


  const { authUser } = useAuth();
  const [isVisible, setIsVisible] = useState(null);
  const { socket, onlineUsers } = useSocketContext();
  const [file, setFile] = useState(null);
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const pickerRef = useRef(null);
  const [triggerPlusIcon, setTriggerPlusIcon] = useState(false);
  const { chatShown, setChatShown } = useVisibleChat();
  const [images,setImages]=useState([]);
  const [isDragging,setIsDragging]=useState(false);
  const [isBlue,setIsBlue]=useState(false);
  const fileInputRef=useRef(null);

  function selectFiles(){
    fileInputRef.current.click();
  }

  const onFileSelect = (e) => {
    const files = e.target.files;
    if (files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
        if (files[i].type.split('/')[0] !== 'image') continue;
        if (!images.some((e) => e.name === files[i].name)) {
            setImages((prevImages) => [
                ...prevImages,
                {
                    name: files[i].name,
                    url: URL.createObjectURL(files[i])
                }
            ]);
            setFile(files[i]); // Update the file state
        }
    }
};

  const deleteImage = (index) => {
    setImages((prevImages) => {
        const updatedImages = prevImages.filter((_, i) => i !== index);
        if (file && file.name === prevImages[index].name) {
            setFile(null); // Clear the file state if the deleted image is the selected file
        }
        return updatedImages;
    });
};

  const handleClickOutside = (event) => {
    if (pickerRef.current && !pickerRef.current.contains(event.target)) {
      setIsPickerVisible(false);
    }
  };
  function onDragOver(e){
    e.preventDefault();
    setIsDragging(true);
    e.dataTransfer.dropEffect = "copy";
    setIsBlue(true);
  }
  function onDragLeave(e){
    e.preventDefault();
  setIsDragging(false);
  setIsBlue(false)

  }
  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    setIsBlue(false);

    const files = e.dataTransfer.files;
    for (let i = 0; i < files.length; i++) {
        if (files[i].type.split('/')[0] !== 'image') continue;
        if (!images.some((e) => e.name === files[i].name)) {
            setImages((prevImages) => [
                ...prevImages,
                {
                    name: files[i].name,
                    url: URL.createObjectURL(files[i])
                }
            ]);
            setFile(files[i]); // Update the file state
        }
    }
};
  const [imgs,setImgs]=useState(false);

  // function uploadImages(){
  //   console.log("The images is ",images);
  //   setImgs(true);
    
  // }

  

  useEffect(() => {
    if (isPickerVisible) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    // Clean up the event listener
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isPickerVisible]);

  // const onDrop = useCallback(acceptedFiles => {
  //   // Do something with the files
  // }, [])

  // const {getRootProps, getInputProps, isDragActive} = useDropzone({onDrop})

  const uploadAndSendFile = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(
        "http://localhost:5000/users/uploading",
        formData
      );
      const fileUrl = res.data.fileUrl;

      // Emit the file message via Socket.io
      socket.emit("sendMessage", {
        type: "file",
        url: fileUrl,
      });

      setFile(null); // Reset file input
    } catch (err) {
      console.error("Error on uploading a file:", err);
    }
  };

  const [sndMsgs, setSndMsgs] = useState("");

  // const nowOnline=

  // const isOnline=nowOnline.map();
  const {
    messaging,
    setMessage,
    selectedConversation,
    setSelectedConversation,
  } = userConversation();

  // useEffect(()=>{
  //   socket?.on("newMessage",(newMessage)=>{
  //     const sound =new Audio(notify)
  //     sound.play();
  //     // if (newMessage.senderId === messaging.sender || newMessage.receiverId === selectedFriendId) {
  //       setMessage((prev) => [...prev, newMessage]);
  //   // }

  //   })
  //   return () => socket?.off("newMessage")
  // },[socket,setMessage,messaging])

  useEffect(() => {
    if (socket) {
      console.log("Socket connected:", socket);
    }
  }, [socket]);

  console.log("Or gg kya haal he", selectedConversation?.pic);
  console.log("Thi is last", messaging);

  console.log("The path of image is ", authUser?.pic);

  const showVisibility = () => {
    setIsVisible(true);
  };
  const hideVisibility = () => {
    setIsVisible(false);
  };
  const handleSndSubmit = async (e) => {
    e.preventDefault();

    // Check if both the message and file are empty
    if (!sndMsgs.trim() && !file) {
        console.log("Message and file are empty. Not sending.");
        return;
    }

    const token = localStorage.getItem("authToken");

    const formData = new FormData();
    if (sndMsgs.trim()) {
        formData.append("message", sndMsgs); // Append the message only if it's not empty
    }
    if (file) {
        formData.append("file", file); // Append the selected file if it exists
    }

    try {
        const res = await axios.post(
            `http://localhost:5000/users/message/send/${selectedConversation?._id}`,
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data", // Set header for file uploads
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        const data = res.data;
        if (!data) {
            console.log(data.message);
        }
        if (data) {
            setMessage([...messaging, data]);
            setSndMsgs("");
            setFile(null);
            setChatShown(true);
            setTriggerPlusIcon(false);
        }
    } catch (err) {
        console.log(err);
    }
};


  useEffect(() => {
    socket?.on("newMessage", (jcais) => {
      // const sound=new Audio(notify);
      // sound.play();
      if (
        selectedConversation?._id === jcais.sender ||
        selectedConversation?._id === jcais.reciever
      ) {
        if (jcais.reciever === authUser._id || jcais.sender === authUser._id) {
          setMessage([...messaging, jcais]);
          // setSearchResults(jcais)
        }
      }

      // if(selectedConversation._id !== jcais.sender || selectedConversation._id !== jcais)

      //   // const sound=new Audio(notify);
      //     // sound.play();

      //   }
      // if(searchSubmit)
      // if(selectedConversation){

      // }
      //   if(jcais.conversationId !== selectedConversation?._id){
      //   // if(jcais.reciever===authUser._id || jcais.sender===messaging.sender){
      //     // setMessage([...messaging,jcais])
      //     sound.play();

      // }

      // if(jcais.reciever===authUser._id || jcais.sender===authUser._id){
      //   if(searchResults){
      //     setMessage([...messaging,jcais])

      //   }

      // }
    });
    return () => socket?.off("newMessage");
  }, [socket, setMessage, messaging]);

  const handleSndingMsging = (e) => {
    setSndMsgs(e.target.value);
  };

  const messageEndRef = useRef(null);
  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messaging]);

  console.log("This is my current messaging", messaging);


  const messageFileAtUrl = (url) => {
    const filename = url.split("/").pop();
    const aTag = document.createElement("a");
    aTag.href = url;
    aTag.setAttribute("download", filename);
    document.body.appendChild(aTag);
    aTag.click();
    aTag.remove();
  };

  return (
    <>
      {/* This is real time messages data */}
      {messaging?.length === 0 && (
        <>
     <div
  className={`lg:fixed lg:top-0 lg:left-[368px] chat-container lg:block lg:border lg:border-r-[1px] lg:border-gray-300 lg:right-0
    md:border-gray-300  chat-container block
    sm:top-0 chat-container sm:bg-white sm:border sm:border-r-[2px] 
    fixed top-0 left-0 w-full lg:w-auto h-full bg-white
    md:fixed md:top-0 md:left-0 md:w-full md:bg-white md:border md:border-r-[2px] md:block

    ${chatShown ? "block" : "hidden"}
    sm:${chatShown ? "block" : "hidden"}
    md:${chatShown ? "block" : "hidden"}

    border border-r-[2px] border-gray-300
    flex flex-col`} // Make the container a flex column
>
  {/* Chat Header */}
  {selectedConversation !== null ? (
                                <div
                                className="
                          bg-white flex items-center justify-between lg:p-4  sm:p-4 pr-4 pl-1 py-4 sm:pl-1 sm:py-6 border border-b-[2px] border-gray-200 md:pl-1 md:p-4
                          
                          "
                              >
                                <div className="flex items-center">
                                <button
        onClick={() => setChatShown((prev) => !prev)}
        className="lg:hidden md:block  block px-2 sm:px-4 md:px-4 sm:text-2xl text-lg"
      >
        <FontAwesomeIcon icon={faAngleLeft} />
      </button>   
                                  <img
                                    src={`http://localhost:5000${selectedConversation?.pic}`}
                                    alt="Marketing Team"
                                    className="w-10 h-10 sm:w-12 sm:h-12 lg:h-10  md:l-10  
                                    md:h-12 md:w-14 lg:w-14 md:l-10 
                                    rounded-full "
                                    />
                                     <div className="ml-4 sm:pl-2  md:pl-2">
                      <h2 className="lg:text-lg md:text-[28px] text-[18px] font-bold text-[#1c125b] sm:text-[28px]">
                        {selectedConversation.name}
                      </h2>
                      <span className="text-gray-500 lg:text-sm md:text-xl sm:text-sm text-[12px] sm:text-[16px] md:text-[18px]">
                        24 members
                      </span>
                    </div>
                                </div>
                                <div className="flex  lg:space-x-6  sm:pr-2 md:space-x-10 sm:space-x-7  space-x-5">
                    <button className="p-1 rounded-lg">
                      {/* Call Icon */}
                      <FontAwesomeIcon
                        icon={faPhone}
                        className="lg:text-xl md:text-3xl sm:text-2xl text-lg text-[#1c125b]"
                      />
                    </button>
                    <button className="p-1 rounded-lg">
                      <FontAwesomeIcon
                        icon={faVideo}
                        className="lg:text-xl sm:text-2xl md:text-3xl  text-lg text-[#1c125b]"
                      />
                    </button>
                    <button className="p-1 rounded-lg">
                      <FontAwesomeIcon
                        icon={faEllipsis}
                        className="lg:text-xl sm:text-2xl md:text-3xl text-lg text-[#1c125b]"
                      />
                    </button>
                  </div>
              </div>
            ) : (
              <div
                className={` h-[100vh] flex flex-col chat-body pt-20 items-center overflow-y-auto bg-[#6A5ACD]  scroll-smooth shadow-[30px_20px_15px_rgba(0,0,0,0.105)]`}
                style={{
                  backgroundImage: `url(${background})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  opacity: 50,
                }}
              >
                <img src={laptop} alt="" className="w-96" />
                <p className="text-center pt-5 pl-5 pr-5  text-[#D3D3D3] items-center text-4xl font-extrabold font-playfair">
                  Connect with Anyone, Anytime
                </p>
                <p className="text-center  text-[#D3D3D3] items-center text-sm font-light pt-2 pb-2 ">
                  Connect with your friends and family through seamless
                  messaging.
                </p>
                <div className="flip flex flex-row space-x-10 pl-4 pr-4 pt-5  ">
                  <button className="rounded-md pl-10 pr-10 pt-3 pb-3 bg-[#D3D3D3] text-[#000033]   ">
                    Get Started
                  </button>
                  <button className="rounded-md pl-10 pr-10 pt-3 pb-3 bg-[#D3D3D3] text-[#000033]">
                    Learn More
                  </button>
                </div>
              </div>
            )}

  {/* Chat Body */}
  <div
    className="chat-body z-100 chat-body overflow-y-auto lg:h-[calc(100vh-180px)] h-[calc(100vh-180px)] flex flex-col  space-y-4 p-4 sm:pt-5  sm:pb-5 scroll-smooth relative z-100"
    
    // Adjust height dynamically
  >
    {messaging?.length === 0 ? (
      <div className="flex flex-col justify-between h-full text-sm">
        <div className="flex-grow"></div>
        <p className="text-gray-400 text-center lg:text-[16px] md:text-md sm:text-md text-xs sm:text-xl">
          Send a message to start the conversation
        </p>
      </div>
    ) : (
      
      messaging.map((msg) => (
        <div
          key={msg._id || msg.timestamp}
          className={`flex items-center ${
            msg.sender === authUser._id ? "justify-end" : "justify-start"
          }`}
        >
          {/* Message content */}
        </div>
      ))
    )}
  </div>

  {/* Chat Input Field */}
  <form
                onSubmit={handleSndSubmit}
                className="w-full overflow-hidden"
              >
                <div className="lg:p-4 md:p-4 sm:p-4 border border-t-[2px] border-gray-200 flex items-center p-4 flex-nowrap wrap md:flex-nowrap sm:flex-nowrap lg:flex-nowrap w-full">
                  <div className="relative w-full flex">
                    <input
                      type="text"
                      name="search"
                      value={sndMsgs}
                      placeholder="Aa"
                      className="flex-1 w-full max-w-full px-4 py-2 pr-12 outline-none border-[2px] border-gray-200 rounded-lg text-lg"
                      onChange={(e) => setSndMsgs(e.target.value)}
                    />

                    {/* Emoji Picker Toggle Button */}
                    <button
                      type="button"
                      className="absolute right-14 top-1/2 transform -translate-y-1/2 flex items-center"
                      onClick={() => setIsPickerVisible(!isPickerVisible)}
                    >
                      <FontAwesomeIcon
                        icon={faFaceSmile}
                        className="text-lg text-gray-500 md:text-lg"
                      />
                    </button>

                    <button
                      type="submit"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center"
                    >
                      <IoMdSend size={24} color="#6B7280" />
                    </button>
                  </div>

                  {/* Buttons */}
                  {/* <button className="p-2 rounded-full ml-2 hidden sm:block lg:opacity-100 lg:pointer-events-auto"> */}
                    <div className="relative">
                      <label
                        htmlFor="fileInput"
                        className="flex items-center justify-center w-10 h-10 rounded-full cursor-pointer"
                        onClick={(e) => {  
                            e.preventDefault(); // Prevent the default behavior of the label
                          setTriggerPlusIcon(!triggerPlusIcon)
                        }}

                      >
                        <FontAwesomeIcon
                          icon={faPlus}
                          className="lg:text-lg sm:text-lg md:text-lg text-gray-500"
                        />
                      </label>

              
                    </div>

                    {triggerPlusIcon && (
  <div className="fixed inset-0 z-50 flex justify-center items-center bg-black bg-opacity-10 backdrop-blur-md">
    <div className="w-full max-w-md bg-white rounded-lg shadow-lg flex flex-col items-center p-6 relative">
      
      {/* Close Button */}
      <div
        className=" rounded-full  absolute right-3  top-2 flex items-center justify-center"
        onClick={() => setTriggerPlusIcon(false)}
      >
        <FontAwesomeIcon
          icon={faXmark}
          size="2xl"
          className="text-black text-2xl font-"
        />
      </div>

      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Search with an image.
      </h2>

      {/* Drag-and-Drop Area */}

      <div className={`${
    isBlue ? "border-blue-500" : "border-gray-300"
  } w-full h-48 border-dashed border-2 flex flex-col items-center justify-center rounded-lg`} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}>
         {isDragging ? (
            
        <span className="text-[#5A4FFF]">Drop images here</span>
    ) : (
        <>
        <div className="container flex flex-col space-y-2 font-semibold  text-[#5A4FFF]  items-center">

        Drag and Drop your files here{" "} <br />
            <span>or</span>
            <span className="select cursor-pointer font-semibold text-[#5A4FFF]" role="button" onClick={selectFiles}>
                Browse to upload files.
            </span>
        </div>
           
        </>
    )}

<input
        id="fileInput"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onFileSelect}
        ref={fileInputRef}
    />
      </div>

      {/* Display selected images */}
      <div className="container mt-6 flex flex-row space-x-9 flex-wrap">
    {images.map((itm, ind) => (
        <div key={ind}>
            <span
                className="delete cursor-pointer text-red-500"
                onClick={() => deleteImage(ind)}
            >
                &times;
            </span>
            <img src={itm.url} alt={itm.name} className="w-20 h-20 object-cover" />
        </div>
    ))}
</div>
      {/* Upload Button */}
      <button type="submit"  className="mt-4 px-4 py-2 bg-[#5A4FFF] text-white rounded-md">
        Upload
      </button>
    </div>
  </div>
)}


                  {/* Other Icons */}
                  <button className="p-2 rounded-full ml-2 hidden sm:block lg:opacity-100 lg:pointer-events-auto md:pointer-events-auto">
                    <FontAwesomeIcon
                      icon={faEllipsis}
                      className="text-gray-500 text-lg"
                    />
                  </button>
                  <button className="p-2 rounded-full ml-2 hidden sm:block lg:opacity-100 lg:pointer-events-auto md:pointer-events-auto">
                    <FontAwesomeIcon
                      icon={faImage}
                      className="text-lg text-gray-500"
                    />
                  </button>
                </div>
                {isPickerVisible && (
        <div ref={pickerRef} className="absolute bottom-14 right-0 max-w-full z-[100] lg:max-w-md sm:max-w-full">
          <Picker
            data={data}
            previewPosition="none"
            onEmojiSelect={(emoji) => {
              setSndMsgs((prev) => prev + emoji.native);
              setIsPickerVisible(false);
            }}
          />
        </div>
      )}
              </form>
</div>
        </>
      )}
      {messaging?.length > 0
        ? messaging.map((msg) => (
            <div
              className={` lg:fixed lg:top-0 lg:left-[368px] chat-container lg:block lg:border lg:border-r-[1px] lg:border-gray-300 lg:right-0
    md:border-gray-300 chat-container

    md:fixed md:top-0 md:left-0 md:w-full md:bg-white md:border md:border-r-[2px] md:block
     chat-container sm:fixed sm:top-0 sm:left-0 sm:w-full sm:bg-white sm:border sm:border-r-[2px] sm:block

    fixed top-0 left-0 w-full  lg:w-auto h-full bg-white
    ${chatShown ? "block" : "hidden"}
        sm:${chatShown ? "block" : "hidden"}
        md:${chatShown ? "block" : "hidden"}
        

    border border-r-[2px] border-gray-300

`}
              key={msg._id || msg.timestamp}
            >
              {selectedConversation !== null && (
                <div
                  className="
            bg-white flex items-center justify-between lg:p-4  sm:p-4 pr-4 pl-1 py-4 sm:pl-1 sm:py-6 border border-b-[2px] border-gray-200 md:pl-1 md:p-6"
                >
                  <div className="flex items-center">
                  <button
        onClick={() => setChatShown((prev) => !prev)}
        className="lg:hidden md:block  block px-2 sm:px-4 md:px-4 sm:text-2xl text-lg"
      >
        <FontAwesomeIcon icon={faAngleLeft} />
      </button>  
                    <img
                      src={`http://localhost:5000${selectedConversation?.pic}`}
                      alt="Marketing Team"
                      className="w-10 h-10 sm:w-12 sm:h-12 lg:h-10 md:h-12 md:w-14 lg:w-14 md:l-10  rounded-full "
                    />
                    <div className="ml-4 sm:pl-2  md:pl-2">
                      <h2 className="lg:text-lg md:text-[28px] text-[18px] font-bold text-[#1c125b] sm:text-[28px]">
                        {selectedConversation.name}
                      </h2>
                      <span className="text-gray-500 lg:text-sm md:text-xl sm:text-sm text-[12px] sm:text-[16px] md:text-[18px]">
                        24 members
                      </span>
                    </div>
                  </div>
                  <div className="flex  lg:space-x-6  sm:pr-2 md:space-x-10 sm:space-x-7  space-x-5">
                    <button className="p-1 rounded-lg">
                      {/* Call Icon */}
                      <FontAwesomeIcon
                        icon={faPhone}
                        className="lg:text-xl md:text-3xl sm:text-2xl text-lg text-[#1c125b]"
                      />
                    </button>
                    <button className="p-1 rounded-lg">
                      <FontAwesomeIcon
                        icon={faVideo}
                        className="lg:text-xl sm:text-2xl md:text-3xl  text-lg text-[#1c125b]"
                      />
                    </button>
                    <button className="p-1 rounded-lg">
                      <FontAwesomeIcon
                        icon={faEllipsis}
                        className="lg:text-xl sm:text-2xl md:text-3xl text-lg text-[#1c125b]"
                      />
                    </button>
                  </div>
                </div>
              )}

              <div
                className="chat-body overflow-y-auto lg:h-[calc(100vh-180px)] h-[calc(100vh-180px)] flex flex-col  space-y-4 p-4 sm:pt-5  sm:pb-5 scroll-smooth relative z-100
  "
              >
                {messaging?.length > 0 &&
                  messaging.map((msg) => (
                    <div
                      key={msg._id || msg.timestamp}
                      className={`flex items-center ${
                        msg.sender === authUser._id
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      {/* Incoming messages (left) */}
                      {msg.sender !== authUser._id && (
                        <>
                          <img
                            src={`http://localhost:5000${selectedConversation?.pic}`}
                            alt="User-1"
                            className="
                  hidden sm:block lg:w-10 lg:h-10 lg:rounded-full 
                  sm:w-12 sm:h-12 sm:rounded-full
                  md:w-14 md:h-14 md:rounded-full
                  
                  pointer-events-none opacity-100 
                  sm:opacity-100 md:opacity-100 lg:opacity-100 
                "
                          />
                          <div className="shlip flex flex-col sm:pl-2 md:pl-3">
                          {msg.message && (<div className="bg-gray-200 lg:p-5 md:p-8 sm:p-[24px]  p-4 lg:rounded-3xl md:rounded-3xl mr-2 sm:rounded-3xl rounded-3xl ">
                            <p
                                ref={messageEndRef}
                                className="lg:text-[16px] md:text-2xl sm:text-xl text-[14px] md:text-[24px]"
                              >
                                {msg.message}
                              </p>                           
                               </div>
                            )}
                            {msg.file  && (
                <div  className="
                bg-gray-200 rounded-3xl text-gradient-to-r w-56 from-[#6A5ACD] to-[#4A90E2] mt-1 text-black


                lg:p-1  sm:p-[24px] md:p-8

                
                ">
                <div className="file-container flex flex-col items-center">
                    {/* Image Container */}
                    <div className="image-container w-48 h-28 rounded-3xl overflow-hidden p-2 items-center">
                            <img
                                src={`http://localhost:5000${msg.file.url}`}
                                alt={msg.file.originalname}
                                className="object-contain items-center rounded-xl"
                            />
                    </div>
        
                    {/* File Info and Actions */}
                    <div className="file-info flex-1 w-full px-2 pb-2">
                    <span className="file-name block text-sm font-medium my-2 truncate w-full">{msg.file.originalname}</span>
        
                            <div className="file-actions w-full">
                <button  onClick={(e) => {
      // Prevent default action of the <a> tag
      e.preventDefault();
      console.log("Downloading file from:", msg.file.url); // Log the URL
      const fileUrl = `http://localhost:5000${msg.file.url}`;
      console.log("Downloading file from:", fileUrl); // Log the full URL
      // messageFileAtUrl(fileUrl);
      // Call the download function
      messageFileAtUrl(msg.file.url);
    }} className=" 
                
                
                bg-gradient-to-r from-[#6A5ACD] to-[#4A90E2]
                
                text-sm text-white px-3 py-2 rounded-2xl hover:bg-gray-100 transition duration-300 w-full">
                    Download
                </button>
        </div>
                    </div>
                </div>
            </div>
              )}

                            
                            <div
                              className="text-gray-400 text-xs pl-4 pt-1

                  lg:text-xs sm:text-xs md:text-lg text-[11px] lg:pt-2 md:pt-2 sm:pt-2
                  
                  
                  "
                            >
                              {new Date(msg?.createdAt).toLocaleDateString(
                                "en-IN",
                                { hour: "numeric", minute: "numeric" }
                              )}
                            </div>
                          </div>
                        </>
                      )}

{msg.sender === authUser._id && (
    <>
        <div className="shlif sm:pr-2 md:pr-3 ">
            {/* Message Text */}
            {msg.message && (
                <div
                    className={`bg-gradient-to-r from-[#6A5ACD] to-[#4A90E2] text-white lg:p-5  sm:p-[24px] p-4 lg:rounded-3xl md:rounded-3xl sm:rounded-3xl rounded-3xl  md:p-8`}
                >
                    <p
                        ref={messageEndRef}
                        className="lg:text-[16px] sm:text-[24px] text-[14px] md:text-2xl"
                    >
                        {msg.message}
                    </p>
                </div>
            )}

            {/* File */}
            {msg.file  && (
                <div  className="bg-gradient-to-r w-56 from-[#6A5ACD] to-[#4A90E2] rounded-3xl mt-1 text-white 
                
                lg:p-1  sm:p-[24px] md:p-8`
                
                ">
                <div className="file-container flex flex-col items-center">
                    {/* Image Container */}
                    <div className="image-container w-48 h-28 rounded-3xl overflow-hidden p-2 items-center">
                            <img
                                src={`http://localhost:5000${msg.file.url}`}
                                alt={msg.file.originalname}
                                className="object-contain items-center rounded-xl"
                            />
                    </div>
        
                    {/* File Info and Actions */}
                    <div className="file-info flex-1 w-full px-2 pb-2">
                    <span className="file-name block text-sm font-medium my-2 truncate w-full">{msg.file.originalname}</span>
        
                            <div className="file-actions w-full">
            <a href={`http://localhost:5000${msg.file.url}`} onClick={(e) => {
      // Prevent default action of the <a> tag
      e.preventDefault();
      console.log("Downloading file from:", msg.file.url); // Log the URL
      const fileUrl = `http://localhost:5000${msg.file.url}`;
      console.log("Downloading file from:", fileUrl); // Log the full URL
      messageFileAtUrl(fileUrl);
      // Call the download function
      messageFileAtUrl(msg.file.url);
    }}>
                <button className="bg-white text-sm text-[#4A90E2] px-3 py-2 rounded-2xl hover:bg-gray-100 transition duration-300 w-full">
                    Download
                </button>
            </a>
        </div>
                    </div>
                </div>
            </div>
              )}
          



            {/* Timestamp */}
            <div className="lg:text-xs sm:text-xs text-gray-400 text-right pr-4  sm:pt-2 pt-1   md:text-lg text-[11px] lg:pt-2 md:pt-2  ">
                {new Date(msg?.createdAt).toLocaleDateString("en-IN", {
                    hour: "numeric",
                    minute: "numeric",
                })}
            </div>
        </div>

        {/* User Avatar */}
        <img
            src={`http://localhost:5000${authUser?.pic}`}
            alt="User 2"
            className="
                hidden sm:block lg:w-10 lg:h-10 lg:rounded-full 
                  md:w-14 md:h-14 md:rounded-full
                sm:w-12 sm:h-12 sm:rounded-full
                pointer-events-none opacity-100 
                sm:opacity-100 md:opacity-100 lg:opacity-100
            "
        />
    </>
)}
                    </div>
                  ))}

                {messaging?.length === 0 &&
                  messaging.map((msg) => (
                    <div
                      key={msg._id || msg.timestamp}
                      className={`flex items-center ${
                        msg.sender === authUser._id
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      {/* Incoming messages (left) */}
                      {msg.sender !== authUser._id && (
                        <>
                          <img
                            src={msg.pic} // Replace with dynamic image source for the other user
                            alt="User 1"
                            className="w-10 h-10 rounded-full"
                          />
                          <div className="shlip flex flex-col">
                            <div className="bg-gray-200 p-5 rounded-3xl ml-2">
                            <p
                                ref={messageEndRef}
                                className="lg:text-[20px] md:text-lg sm:text-lg text-[14px]"
                              >
                                {msg.message}
                              </p>                             </div>
                            <div className="text-gray-400 text-xs pl-4 pt-2">
                              {new Date(msg?.createdAt).toLocaleDateString(
                                "en-IN",
                                { hour: "numeric", minute: "numeric" }
                              )}
                            </div>
                          </div>
                        </>
                      )}

                      {msg.sender === authUser._id && (
                        <>
                          <div className="shlif ">
                            <div className="bg-blue-500 text-white p-5 rounded-3xl mr-2">
                            <p
                                ref={messageEndRef}
                                className="lg:text-[16px] md:text-lg sm:text-lg text-[14px]"
                              >
                                {msg.message}
                              </p>                             </div>
                            <div className="text-xs text-gray-400 text-right pr-4 pt-2">
                              {new Date(msg?.createdAt).toLocaleDateString(
                                "en-IN",
                                { hour: "numeric", minute: "numeric" }
                              )}
                            </div>
                          </div>

                          <img
                            src={msg.pic} // Replace with dynamic image source for authUser
                            alt="User 2"
                            className="w-10 h-10 rounded-full"
                          />
                        </>
                      )}


                      
                    </div>
                  ))}
              </div>

              {/* {
  msg.sender !== authUser._id && (<div className="flex items-center justify-end">
   
<div className="bg-red-500 text-white pt-6 p-4 rounded-lg">
  
      <p>{msg?.message}</p>
      <div className="text-xs">Friday 4:10pm</div>
   
        </div>
        <img
      src="user2.jpg"  // Replace with dynamic image source
      alt="User 2"
      className="w-10 h-10 rounded-full"
    />

  </div>)
}  */}

              {/* 
  <div className={`flex space-x-4 justify-end ${msg.reciever !== authUser._id ? 'chat-end' : 'chat-start'}`}>
    <div className="bg-red-500 text-white p-4 rounded-lg">
      <p>{msg?.message}</p>
      <div className="text-xs">Friday 4:10pm</div>
    </div>
    <img
      src="user2.jpg"  // Replace with dynamic image source
      alt="User 2"
      className="w-10 h-10 rounded-full"
    />
  </div> */}

              {/* Chat Input */}

              <form
                onSubmit={handleSndSubmit}
                className="w-full overflow-hidden"
              >
                <div className="lg:p-4 md:p-4 sm:p-4 border border-t-[2px] border-gray-200 flex items-center p-4 flex-nowrap wrap md:flex-nowrap sm:flex-nowrap lg:flex-nowrap w-full">
                  <div className="relative w-full flex">
                    <input
                      type="text"
                      name="search"
                      value={sndMsgs}
                      placeholder="Aa"
                      className="flex-1 w-full max-w-full px-4 py-2 pr-12 outline-none border-[2px] border-gray-200 rounded-lg text-lg"
                      onChange={(e) => setSndMsgs(e.target.value)}
                    />

                    {/* Emoji Picker Toggle Button */}
                    <button
                      type="button"
                      className="absolute right-14 top-1/2 transform -translate-y-1/2 flex items-center"
                      onClick={() => setIsPickerVisible(!isPickerVisible)}
                    >
                      <FontAwesomeIcon
                        icon={faFaceSmile}
                        className="text-lg text-gray-500 md:text-lg"
                      />
                    </button>

                    <button
                      type="submit"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center"
                    >
                      <IoMdSend size={24} color="#6B7280" />
                    </button>
                  </div>

                  {/* Buttons */}
                  {/* <button className="p-2 rounded-full ml-2 hidden sm:block lg:opacity-100 lg:pointer-events-auto"> */}
                    <div className="relative">
                      <label
                        htmlFor="fileInput"
                        className="flex items-center justify-center w-10 h-10 rounded-full cursor-pointer"
                        onClick={(e) => {  
                            e.preventDefault(); // Prevent the default behavior of the label
                          setTriggerPlusIcon(!triggerPlusIcon)
                        }}

                      >
                        <FontAwesomeIcon
                          icon={faPlus}
                          className="lg:text-lg sm:text-lg md:text-lg text-gray-500"
                        />
                      </label>

              
                    </div>

                    {triggerPlusIcon && (
  <div className="fixed inset-0 z-50 flex justify-center items-center bg-black bg-opacity-10 backdrop-blur-md">
    <div className="w-full max-w-md bg-white rounded-lg shadow-lg flex flex-col items-center p-6 relative">
      
      {/* Close Button */}
      <div
        className=" rounded-full  absolute right-3  top-2 flex items-center justify-center"
        onClick={() => setTriggerPlusIcon(false)}
      >
        <FontAwesomeIcon
          icon={faXmark}
          size="2xl"
          className="text-black text-2xl font-"
        />
      </div>

      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Search with an image.
      </h2>

      {/* Drag-and-Drop Area */}

      <div className={`${
    isBlue ? "border-blue-500" : "border-gray-300"
  } w-full h-48 border-dashed border-2 flex flex-col items-center justify-center rounded-lg`} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}>
         {isDragging ? (
            
        <span className="text-[#5A4FFF]">Drop images here</span>
    ) : (
        <>
        <div className="container flex flex-col space-y-2 font-semibold  text-[#5A4FFF]  items-center">

        Drag and Drop your files here{" "} <br />
            <span>or</span>
            <span className="select cursor-pointer font-semibold text-[#5A4FFF]" role="button" onClick={selectFiles}>
                Browse to upload files.
            </span>
        </div>
           
        </>
    )}

<input
        id="fileInput"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onFileSelect}
        ref={fileInputRef}
    />
      </div>

      {/* Display selected images */}
      <div className="container mt-6 flex flex-row space-x-9 flex-wrap">
    {images.map((itm, ind) => (
        <div key={ind}>
            <span
                className="delete cursor-pointer text-red-500"
                onClick={() => deleteImage(ind)}
            >
                &times;
            </span>
            <img src={itm.url} alt={itm.name} className="w-20 h-20 object-cover" />
        </div>
    ))}
</div>
      {/* Upload Button */}
      <button type="submit"  className="mt-4 px-4 py-2 bg-[#5A4FFF] text-white rounded-md">
        Upload
      </button>
    </div>
  </div>
)}


                  {/* Other Icons */}
                  <button className="p-2 rounded-full ml-2 hidden sm:block lg:opacity-100 lg:pointer-events-auto md:pointer-events-auto">
                    <FontAwesomeIcon
                      icon={faEllipsis}
                      className="text-gray-500 text-lg"
                    />
                  </button>
                  <button className="p-2 rounded-full ml-2 hidden sm:block lg:opacity-100 lg:pointer-events-auto md:pointer-events-auto">
                    <FontAwesomeIcon
                      icon={faImage}
                      className="text-lg text-gray-500"
                    />
                  </button>
                </div>
                {isPickerVisible && (
        <div ref={pickerRef} className="absolute bottom-14 right-0 max-w-full z-[100] lg:max-w-md sm:max-w-full">
          <Picker
            data={data}
            previewPosition="none"
            onEmojiSelect={(emoji) => {
              setSndMsgs((prev) => prev + emoji.native);
              setIsPickerVisible(false);
            }}
          />
        </div>
      )}
              </form>
            </div>
          ))
        : messaging.map((msg) => (
            <div
              className={`lg:fixed lg:top-0 lg:left-[350px] lg:h-screen chat-container lg:w-[922px] lg:block lg:max-w-7xl lg:bg-white lg:border lg:border-r-[2px] lg:border-gray-300 md:border-gray-300  md:fixed md:top-0 md:left-[350px] md:h-screen chat-container md:w-[922px] md:max-w-7xl md:bg-white md:border md:border-r-[2px] md:hidden sm:fixed sm:top-0 sm:left-[350px] sm:h-screen chat-container sm:w-[922px] sm:max-w-7xl sm:bg-white sm:border sm:border-r-[2px] sm:border-gray-300 sm:hidden fixed top-0 left-[350px] h-screen chat-container w-[922px] max-w-7xl bg-white border border-r-[2px] border-gray-300 hidden`}
              key={msg._id}
            >
              {selectedConversation === null && (
                 <div
                 className="
           bg-white flex items-center justify-between lg:p-4 md:p-4 sm:p-4 pr-4 pl-1 py-4 border border-b-[2px] border-gray-200 "
               >
                 <div className="flex items-center">
                 <button
       onClick={() => setChatShown((prev) => !prev)}
       className="lg:hidden md:hidden sm:hidden block px-2 text-lg"
     >
       <FontAwesomeIcon icon={faAngleLeft} />
     </button>  
                   <img
                     src={`http://localhost:5000${selectedConversation?.pic}`}
                     alt="Marketing Team"
                     className="w-10 h-10 rounded-full"
                   />
                   <div className="ml-4 ">
                     <h2 className="lg:text-lg md:text-lg text-[52px] font-bold text-[#1c125b] ">
                       {selectedConversation.name}
                     </h2>
                     <span className="text-gray-500 lg:text-sm md:text-sm sm:text-sm text-[12px]">
                       24 members
                     </span>
                   </div>
                 </div>
                  <div className="flex space-x-4">
                    <button className="p-2 rounded-lg">
                      {/* Call Icon */}
                      <FontAwesomeIcon
                        icon={faPhone}
                        className="text-xl text-[#1c125b]"
                      />
                    </button>
                    <button className="p-2 rounded-lg">
                      <FontAwesomeIcon
                        icon={faVideo}
                        className="text-xl text-[#1c125b]"
                      />
                    </button>
                    <button className="p-2 rounded-lg">
                      <FontAwesomeIcon
                        icon={faEllipsis}
                        className="text-xl text-[#1c125b]"
                      />
                    </button>
                  </div>
                </div>
              )}

              <div className="chat-body overflow-y-auto h-[440px] bg-white  space-y-4 p-4 scroll-smooth">
                {messaging?.length === 0 &&
                  messaging.map((msg) => (
                    <div
                      key={msg._id}
                      className={`flex items-center ${
                        msg.sender === authUser._id
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      {/* Incoming messages (left) */}
                      {msg.sender !== authUser._id && (
                        <>
                          <img
                            src={msg.pic} // Replace with dynamic image source for the other user
                            alt="User 1"
                            className="w-10 h-10 rounded-full"
                          />
                          <div className="shlip flex flex-col">
                            <div className="bg-gray-200 p-5 rounded-3xl ml-2">
                            <p
                                ref={messageEndRef}
                                className="lg:text-[16px] md:text-lg sm:text-lg text-[14px]"
                              >
                                {msg.message}
                              </p>                            </div>
                            <div className="text-gray-400 text-xs pl-4 pt-2">
                              {new Date(msg?.createdAt).toLocaleDateString(
                                "en-IN",
                                { hour: "numeric", minute: "numeric" }
                              )}
                            </div>
                          </div>
                        </>
                      )}

                      {msg.sender === authUser._id && (
                        <>
                          <div className="shlif ">
                            <div className="bg-blue-500 text-white p-5 rounded-3xl mr-2">
                            <p
                                ref={messageEndRef}
                                className="lg:text-[16px] md:text-lg sm:text-lg text-[14px]"
                              >
                                {msg.message}
                              </p>  
                                                         </div>
                            <div className="text-xs text-gray-400 text-right pr-4 pt-2">
                              {new Date(msg?.createdAt).toLocaleDateString(
                                "en-IN",
                                { hour: "numeric", minute: "numeric" }
                              )}
                            </div>
                          </div>
                          
                          <img
                            src={msg.pic} // Replace with dynamic image source for authUser
                            alt="User 2"
                            className="w-10 h-10 rounded-full"
                          />
                        </>
                      )}
                    </div>
                  ))}
                {messaging?.length === 0 &&
                  messaging.map((msg) => (
                    <div
                      key={msg._id}
                      className={`flex items-center ${
                        msg.sender === authUser._id
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      {/* Incoming messages (left) */}
                      {msg.sender !== authUser._id && (
                        <>
                          <img
                            src={msg.pic} // Replace with dynamic image source for the other user
                            alt="User 1"
                            className="w-10 h-10 rounded-full"
                          />
                          <div className="shlip flex flex-col">
                            <div className="bg-gray-200 p-5 rounded-3xl ml-2">
                            <p
                                ref={messageEndRef}
                                className="lg:text-[16px] md:text-lg sm:text-lg text-[14px]"
                              >
                                {msg.message}
                              </p>                           </div>
                            <div className="text-gray-400 text-xs pl-4 pt-2">
                              {new Date(msg?.createdAt).toLocaleDateString(
                                "en-IN",
                                { hour: "numeric", minute: "numeric" }
                              )}
                            </div>
                          </div>
                        </>
                      )}

                      {msg.sender === authUser._id && (
                        <>
                          <div className="shlif ">
                            <div className="bg-blue-500 text-white p-5 rounded-3xl mr-2">
                            <p
                                ref={messageEndRef}
                                className="lg:text-[16px] md:text-lg sm:text-lg text-[14px]"
                              >
                                {msg.message}
                              </p>                             </div>
                            <div className="text-xs text-gray-400 text-right pr-4 pt-2">
                              {new Date(msg?.createdAt).toLocaleDateString(
                                "en-IN",
                                { hour: "numeric", minute: "numeric" }
                              )}
                            </div>
                          </div>

                          <img
                            src={msg.pic} // Replace with dynamic image source for authUser
                            alt="User 2"
                            className="w-10 h-10 rounded-full"
                          />
                        </>
                      )}
                    </div>
                  ))}
              </div>

              {/* {
msg.sender !== authUser._id && (<div className="flex items-center justify-end">
 
<div className="bg-red-500 text-white pt-6 p-4 rounded-lg">

    <p>{msg?.message}</p>
    <div className="text-xs">Friday 4:10pm</div>
 
      </div>
      <img
    src="user2.jpg"  // Replace with dynamic image source
    alt="User 2"
    className="w-10 h-10 rounded-full"
  />

</div>)
}  */}

              {/* 
<div className={`flex space-x-4 justify-end ${msg.reciever !== authUser._id ? 'chat-end' : 'chat-start'}`}>
  <div className="bg-red-500 text-white p-4 rounded-lg">
    <p>{msg?.message}</p>
    <div className="text-xs">Friday 4:10pm</div>
  </div>
  <img
    src="user2.jpg"  // Replace with dynamic image source
    alt="User 2"
    className="w-10 h-10 rounded-full"
  />
</div> */}

              {/* Chat Input */}

            </div>
          ))}
    </>
  );
};

export default ChatApp;
