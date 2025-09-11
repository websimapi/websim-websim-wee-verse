import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
import React, { useState, useEffect, useCallback } from "react";
import { createRoot } from "react-dom/client";
import { WebsimSocket, useQuery } from "@websim/use-query";
const room = new WebsimSocket();
const Header = ({ currentView, setCurrentView }) => /* @__PURE__ */ jsxDEV("header", { className: "bg-white shadow-md sticky top-0 z-10", children: /* @__PURE__ */ jsxDEV("nav", { className: "container mx-auto px-4 py-3 flex justify-between items-center", children: [
  /* @__PURE__ */ jsxDEV("h1", { className: "text-2xl font-bold text-indigo-600", children: "Wee-verse" }, void 0, false, {
    fileName: "<stdin>",
    lineNumber: 12,
    columnNumber: 13
  }),
  /* @__PURE__ */ jsxDEV("div", { className: "flex space-x-2", children: [
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        onClick: () => setCurrentView("gallery"),
        className: `px-3 py-2 text-sm font-medium rounded-md ${currentView === "gallery" ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-indigo-100"}`,
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-users mr-1" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 18,
            columnNumber: 21
          }),
          " Gallery"
        ]
      },
      void 0,
      true,
      {
        fileName: "<stdin>",
        lineNumber: 14,
        columnNumber: 17
      }
    ),
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        onClick: () => setCurrentView("my-wees"),
        className: `px-3 py-2 text-sm font-medium rounded-md ${currentView === "my-wees" ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-indigo-100"}`,
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-user mr-1" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 24,
            columnNumber: 21
          }),
          " My Wees"
        ]
      },
      void 0,
      true,
      {
        fileName: "<stdin>",
        lineNumber: 20,
        columnNumber: 17
      }
    )
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 13,
    columnNumber: 13
  })
] }, void 0, true, {
  fileName: "<stdin>",
  lineNumber: 11,
  columnNumber: 9
}) }, void 0, false, {
  fileName: "<stdin>",
  lineNumber: 10,
  columnNumber: 5
});
const ImageUploader = ({ onWeeCreated }) => {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("Default");
  const [backgroundColor, setBackgroundColor] = useState("light gray");
  const [customPrompt, setCustomPrompt] = useState("");
  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
        setError("");
      };
      reader.readAsDataURL(file);
    }
  };
  const createWee = async () => {
    if (!image) return;
    setLoading(true);
    setError("");
    try {
      setStatus("Analyzing your handsome face...");
      const analysisCompletion = await websim.chat.completions.create({
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Is there a human or an animal in this image? Respond with JSON: {"isHumanOrAnimal": boolean}`
              },
              {
                type: "image_url",
                image_url: { url: image }
              }
            ]
          }
        ],
        json: true
      });
      const result = JSON.parse(analysisCompletion.content);
      if (!result.isHumanOrAnimal) {
        setError("No human or animal detected. Please try another photo!");
        setLoading(false);
        setImage(null);
        setStatus("");
        return;
      }
      setStatus("Creating your Wee... this can take a moment!");
      const templates = {
        "Default": "",
        "Adventurer": "wearing adventurer's gear, like a leather jacket and boots",
        "Sci-Fi": "wearing a futuristic silver jumpsuit with glowing blue lines",
        "Magical": "wearing elegant wizard robes and holding a glowing magical orb",
        "Cyberpunk": "with cybernetic enhancements, wearing a neon-lit jacket in a dark city"
      };
      let finalPrompt = "A cute, friendly, Mii-style cartoon avatar based on the person in the image. Full body.";
      if (selectedTemplate !== "Default" && templates[selectedTemplate]) {
        finalPrompt += ` ${templates[selectedTemplate]}.`;
      }
      if (customPrompt) {
        finalPrompt += ` ${customPrompt}.`;
      }
      finalPrompt += ` Simple solid ${backgroundColor} background.`;
      const imageGenResult = await websim.imageGen({
        prompt: finalPrompt,
        image_inputs: [{ url: image }],
        aspect_ratio: "1:1"
      });
      const weeImageUrl = imageGenResult.url;
      setStatus("Saving your Wee to the universe...");
      const newWee = await room.collection("wees").create({ image_url: weeImageUrl });
      const currentUser = await window.websim.getCurrentUser();
      const historyRecordId = currentUser.id;
      const existingHistoryRecords = await room.collection("wee_history").filter({ id: historyRecordId }).getList();
      const existingHistory = existingHistoryRecords.length > 0 ? existingHistoryRecords[0] : null;
      const newHistoryEntry = {
        imageUrl: weeImageUrl,
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      const currentHistoryArray = existingHistory ? existingHistory.history : [];
      const updatedHistory = [...currentHistoryArray, newHistoryEntry];
      await room.collection("wee_history").upsert({
        id: historyRecordId,
        history: updatedHistory
      });
      onWeeCreated(newWee);
      setImage(null);
      setSelectedTemplate("Default");
      setBackgroundColor("light gray");
      setCustomPrompt("");
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
      setStatus("");
    }
  };
  return /* @__PURE__ */ jsxDEV("div", { className: "bg-white p-6 rounded-lg shadow-lg mb-8 max-w-md mx-auto", children: [
    /* @__PURE__ */ jsxDEV("h2", { className: "text-xl font-bold text-center text-gray-800 mb-4", children: "Create a New Wee!" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 165,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "flex flex-col items-center", children: [
      /* @__PURE__ */ jsxDEV("label", { htmlFor: "file-upload", className: "w-full h-48 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-indigo-500 hover:bg-gray-50 transition-colors", children: image ? /* @__PURE__ */ jsxDEV("img", { src: image, alt: "Preview", className: "max-h-full max-w-full object-contain rounded-lg" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 169,
        columnNumber: 25
      }) : /* @__PURE__ */ jsxDEV("div", { className: "text-center text-gray-500", children: [
        /* @__PURE__ */ jsxDEV("i", { className: "fas fa-camera text-4xl mb-2" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 172,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV("p", { children: "Tap to upload a photo" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 173,
          columnNumber: 29
        })
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 171,
        columnNumber: 25
      }) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 167,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("input", { id: "file-upload", type: "file", accept: "image/*", className: "hidden", onChange: handleImageChange, disabled: loading }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 177,
        columnNumber: 17
      }),
      image && /* @__PURE__ */ jsxDEV("div", { className: "w-full mt-4 p-4 border rounded-lg bg-gray-50 fade-in", children: [
        /* @__PURE__ */ jsxDEV("h3", { className: "text-lg font-semibold text-gray-700 mb-3 text-center", children: "Customize Your Wee" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 181,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "mb-4", children: [
          /* @__PURE__ */ jsxDEV("label", { className: "block text-sm font-medium text-gray-600 mb-2", children: "Choose a Style:" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 185,
            columnNumber: 29
          }),
          /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-2", children: ["Default", "Adventurer", "Sci-Fi", "Magical", "Cyberpunk"].map((template) => /* @__PURE__ */ jsxDEV(
            "button",
            {
              onClick: () => setSelectedTemplate(template),
              className: `px-3 py-2 text-xs sm:text-sm rounded-md transition-colors ${selectedTemplate === template ? "bg-indigo-600 text-white shadow-md" : "bg-white hover:bg-indigo-100 text-gray-700 border"}`,
              children: template
            },
            template,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 188,
              columnNumber: 37
            }
          )) }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 186,
            columnNumber: 29
          })
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 184,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "mb-4", children: [
          /* @__PURE__ */ jsxDEV("label", { className: "block text-sm font-medium text-gray-600 mb-2", children: "Background Color:" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 201,
            columnNumber: 29
          }),
          /* @__PURE__ */ jsxDEV("div", { className: "flex justify-center flex-wrap gap-2", children: ["light gray", "sky blue", "light pink", "mint green", "lavender", "white"].map((color) => /* @__PURE__ */ jsxDEV(
            "button",
            {
              onClick: () => setBackgroundColor(color),
              className: `w-8 h-8 rounded-full border-2 transition-transform transform hover:scale-110 ${backgroundColor === color ? "border-indigo-500 scale-110" : "border-transparent"}`,
              style: { backgroundColor: color.replace(" ", "") === "lightgray" ? "#d3d3d3" : color.replace(" ", "") },
              title: color
            },
            color,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 204,
              columnNumber: 37
            }
          )) }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 202,
            columnNumber: 29
          })
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 200,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("label", { htmlFor: "custom-prompt", className: "block text-sm font-medium text-gray-600 mb-2", children: "Add more details (optional):" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 217,
            columnNumber: 29
          }),
          /* @__PURE__ */ jsxDEV(
            "textarea",
            {
              id: "custom-prompt",
              rows: "2",
              className: "w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-sm",
              placeholder: "e.g., 'wearing glasses', 'has a friendly dog sidekick'",
              value: customPrompt,
              onChange: (e) => setCustomPrompt(e.target.value),
              disabled: loading
            },
            void 0,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 218,
              columnNumber: 29
            }
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 216,
          columnNumber: 25
        })
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 180,
        columnNumber: 21
      }),
      error && /* @__PURE__ */ jsxDEV("p", { className: "text-red-500 mt-2 text-sm", children: error }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 231,
        columnNumber: 27
      }),
      /* @__PURE__ */ jsxDEV("button", { onClick: createWee, disabled: !image || loading, className: "mt-4 w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 flex items-center justify-center", children: loading ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("div", { className: "loader mr-3", style: { width: "20px", height: "20px", borderWidth: "3px" } }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 236,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV("span", { children: status || "Creating..." }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 237,
          columnNumber: 29
        })
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 235,
        columnNumber: 25
      }) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("i", { className: "fas fa-magic mr-2" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 241,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV("span", { children: "Make my Wee" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 242,
          columnNumber: 29
        })
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 240,
        columnNumber: 25
      }) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 233,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 166,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 164,
    columnNumber: 9
  });
};
const WeeCard = ({ wee }) => {
  const [user, setUser] = useState({ username: "loading..." });
  useEffect(() => {
    if (wee.user_id) {
      window.websim.getUser(wee.user_id).then((u) => {
        if (u) setUser(u);
        else setUser({ username: "Unknown" });
      });
    }
  }, [wee.user_id]);
  return /* @__PURE__ */ jsxDEV("div", { className: "bg-white rounded-lg shadow-md overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 fade-in", children: [
    /* @__PURE__ */ jsxDEV("img", { src: wee.image_url, alt: "A Wee", className: "w-full h-auto aspect-square object-cover" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 265,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "p-3 bg-gray-50", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center", children: [
      /* @__PURE__ */ jsxDEV("img", { src: `https://images.websim.com/avatar/${user.username}`, className: "w-6 h-6 rounded-full mr-2", alt: user.username }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 268,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("p", { className: "text-sm font-medium text-gray-700 truncate", children: user.username }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 269,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 267,
      columnNumber: 17
    }) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 266,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 264,
    columnNumber: 9
  });
};
const WeeGallery = () => {
  const { data: wees, loading } = useQuery(room.query("SELECT w.id, w.image_url, w.user_id, w.created_at FROM public.wees w ORDER BY w.created_at DESC"));
  if (loading && (!wees || wees.length === 0)) {
    return /* @__PURE__ */ jsxDEV("div", { className: "text-center p-10", children: /* @__PURE__ */ jsxDEV("div", { className: "loader mx-auto", style: { borderColor: "#4f46e5", borderBottomColor: "#f0f4f8" } }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 280,
      columnNumber: 50
    }) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 280,
      columnNumber: 16
    });
  }
  if (!wees || wees.length === 0) {
    return /* @__PURE__ */ jsxDEV("p", { className: "text-center text-gray-500 py-10", children: "No Wees in the universe yet. Be the first!" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 284,
      columnNumber: 16
    });
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4", children: wees.map((wee) => /* @__PURE__ */ jsxDEV(WeeCard, { wee }, wee.id, false, {
    fileName: "<stdin>",
    lineNumber: 289,
    columnNumber: 30
  })) }, void 0, false, {
    fileName: "<stdin>",
    lineNumber: 288,
    columnNumber: 9
  });
};
const MyWees = () => {
  const [currentUser, setCurrentUser] = useState(null);
  useEffect(() => {
    window.websim.getCurrentUser().then(setCurrentUser);
  }, []);
  const { data: history, loading } = useQuery(
    currentUser ? room.collection("wee_history").filter({ id: currentUser.id }) : null
  );
  const userHistory = history && history.length > 0 ? history[0].history : [];
  const reversedHistory = [...userHistory].reverse();
  if (loading) {
    return /* @__PURE__ */ jsxDEV("div", { className: "text-center p-10", children: /* @__PURE__ */ jsxDEV("div", { className: "loader mx-auto", style: { borderColor: "#4f46e5", borderBottomColor: "#f0f4f8" } }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 309,
      columnNumber: 50
    }) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 309,
      columnNumber: 16
    });
  }
  if (reversedHistory.length === 0) {
    return /* @__PURE__ */ jsxDEV("p", { className: "text-center text-gray-500 py-10", children: "You haven't created any Wees yet. Let's make one!" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 313,
      columnNumber: 16
    });
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "space-y-4", children: reversedHistory.map((item, index) => /* @__PURE__ */ jsxDEV("div", { className: "bg-white p-4 rounded-lg shadow-md flex items-center space-x-4 fade-in", children: [
    /* @__PURE__ */ jsxDEV("img", { src: item.imageUrl, alt: "My Wee", className: "w-20 h-20 rounded-lg object-cover" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 320,
      columnNumber: 22
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "flex-grow", children: [
      /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500", children: "Created on:" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 322,
        columnNumber: 26
      }),
      /* @__PURE__ */ jsxDEV("p", { className: "font-medium text-gray-800", children: new Date(item.createdAt).toLocaleString() }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 323,
        columnNumber: 26
      })
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 321,
      columnNumber: 22
    })
  ] }, index, true, {
    fileName: "<stdin>",
    lineNumber: 319,
    columnNumber: 18
  })) }, void 0, false, {
    fileName: "<stdin>",
    lineNumber: 317,
    columnNumber: 9
  });
};
function App() {
  const [wees, setWees] = useState([]);
  const [currentView, setCurrentView] = useState("gallery");
  const handleWeeCreated = useCallback((newWee) => {
  }, []);
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(Header, { currentView, setCurrentView }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 343,
      columnNumber: 13
    }, this),
    /* @__PURE__ */ jsxDEV("main", { className: "container mx-auto p-4 flex-grow", children: [
      /* @__PURE__ */ jsxDEV(ImageUploader, { onWeeCreated: handleWeeCreated }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 345,
        columnNumber: 17
      }, this),
      currentView === "gallery" && /* @__PURE__ */ jsxDEV(WeeGallery, {}, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 347,
        columnNumber: 47
      }, this),
      currentView === "my-wees" && /* @__PURE__ */ jsxDEV(MyWees, {}, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 348,
        columnNumber: 47
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 344,
      columnNumber: 13
    }, this),
    /* @__PURE__ */ jsxDEV("footer", { className: "text-center py-4 text-sm text-gray-500", children: "Welcome to the Wee-verse!" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 350,
      columnNumber: 13
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 342,
    columnNumber: 9
  }, this);
}
const root = createRoot(document.getElementById("root"));
root.render(/* @__PURE__ */ jsxDEV(App, {}, void 0, false, {
  fileName: "<stdin>",
  lineNumber: 358,
  columnNumber: 13
}));
