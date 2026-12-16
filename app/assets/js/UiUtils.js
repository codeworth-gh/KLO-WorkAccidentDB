/* jshint esversion:6 */
/*
 * Utility stuff for UI in Javascript. Plain DOM, no dependencies.
 *
 * @Author: Michael Bar-Sinai
 */

const UiUtils = (function () {

    const makeElement = function (type, options, content) {
        const emt = document.createElement(type);
        if (typeof options === 'string') {
            options = {
                classes: [options]
            };
        }
        if (options) {
            if (options.classes) {
                const classes = (typeof options.classes === 'string') ? options.classes.split(/\s+/) : options.classes;
                classes.filter(c => c).forEach(c => emt.classList.add(c));
            }
            if ( options.data  ) { Object.assign(emt.dataset, options.data); }
            if ( options.value ) { emt.value = options.value; }
            if ( options.id    ) { emt.id = options.id; console.log("setting id to " + options.id);}
            if ( options.name  ) { emt.name=options.name; }
            if ( options.src   ) { emt.src=options.src; }
            if ( options.selected    ) { emt.selected=true; }
            if ( options.checked     ) { emt.checked=true; }
            if ( options.placeholder ) { emt.placeholder=options.placeholder; }
        }

        if (typeof content !== 'undefined') {
            if ( !Array.isArray(content) ) {
                content = [content];
            }
            content.forEach( function(sub) {
                if (typeof sub === 'string') {
                    if ( sub.indexOf("<") >= 0 || (sub.startsWith("&")&&sub.endsWith(";")) ) {
                        emt.innerHTML = sub;
                    } else {
                        emt.append(document.createTextNode(sub));
                    }
                } else {
                    emt.append(sub);
                }
            });
        }
        return emt;
    };

    const makeA = function (href, options, content) {
        const emt = makeElement("a", options, content);
        emt.href = href;
        if ( options.target ) {
            emt.target = options.target;
        }
        return emt;
    };

    var makeLi = function (options, content) {
        return makeElement("li", options, content);
    };

    var makeButton = function (onClick, options, content) {
        var btn = makeElement("button", options, content);
        btn.onclick = onClick;
        return btn;
    };

    var makeImg = function (src, option, content) {
        var img = makeElement("img", option, content);
        img.src = src;
        return img;
    };

    var makeMakeElement = function(elementType) {
        return function(options, content){
            return makeElement(elementType, options, content);
        };
    };

    // Inline SVG icons (same artwork as views/comps/svg/*).
    const svgIcon = d => '<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 16 16" width="16" height="16"><path fill-rule="evenodd" d="' + d + '"></path></svg>';
    const ICONS = {
        edit:  svgIcon("M11.013 1.427a1.75 1.75 0 012.474 0l1.086 1.086a1.75 1.75 0 010 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 01-.927-.928l.929-3.25a1.75 1.75 0 01.445-.758l8.61-8.61zm1.414 1.06a.25.25 0 00-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 000-.354l-1.086-1.086zM11.189 6.25L9.75 4.81l-6.286 6.287a.25.25 0 00-.064.108l-.558 1.953 1.953-.558a.249.249 0 00.108-.064l6.286-6.286z"),
        trash: svgIcon("M6.5 1.75a.25.25 0 01.25-.25h2.5a.25.25 0 01.25.25V3h-3V1.75zm4.5 0V3h2.25a.75.75 0 010 1.5H2.75a.75.75 0 010-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75zM4.496 6.675a.75.75 0 10-1.492.15l.66 6.6A1.75 1.75 0 005.405 15h5.19c.9 0 1.652-.681 1.741-1.576l.66-6.6a.75.75 0 00-1.492-.149l-.66 6.6a.25.25 0 01-.249.225h-5.19a.25.25 0 01-.249-.225l-.66-6.6z"),
        check: svgIcon("M1.5 8a6.5 6.5 0 1113 0 6.5 6.5 0 01-13 0zM0 8a8 8 0 1116 0A8 8 0 010 8zm11.78-1.72a.75.75 0 00-1.06-1.06L6.75 9.19 5.28 7.72a.75.75 0 00-1.06 1.06l2 2a.75.75 0 001.06 0l4.5-4.5z")
    };

    var icon = function (iconName, extraClasses) {
        return makeElement("span", {
            classes: ["icon"].concat(extraClasses || [])
        }, ICONS[iconName]);
    };

    var editButton = function(cb) {
        return makeButton(cb,
            {classes:["btn","btn-sm","btn-outline-warning"]},
            [ icon("edit"), ""]
        );
    };
    var removeButton = function(cb) {
        return makeButton(cb,
            {classes:["btn","btn-sm","btn-outline-danger"]},
            [ icon("trash"), ""]
        );
    };

    // Properties used in "highlight"
    var HIGHLIGHT_PROPERTIES = {
        "error":   {color: "#FFAAAA", count:5, duration:1000},
        "warning": {color: "#ffcb59", count:2, duration:1000},
        "success": {color: "#88FF88", count:1, duration:4000},
        "defaults": {color:"#FFFFAA", count:1, duration:2000}
    };

    var highlight = function( emt, reason ) {
        if ( ! reason ) {
            reason = "defaults";
        }
        var properties = HIGHLIGHT_PROPERTIES[reason];
        if ( ! properties ) {
            console.log("Warning: reason '" + reason + "' unknown for highlight.");
            properties = HIGHLIGHT_PROPERTIES.defaults;
        }
        // Fade the background from the highlight color back to the element's own, `count` times.
        const baseColor = getComputedStyle(emt).backgroundColor;
        emt.animate(
            [ {backgroundColor: properties.color}, {backgroundColor: baseColor} ],
            {duration: properties.duration, iterations: properties.count, easing: "ease-in"}
        );
    };

    var onEnter = function( fld, hdlr ) {
        fld.addEventListener("keyup", function(event) {
            if (event.key === "Enter") {
                hdlr();
            }
        });
    };

    var documentReady = function(callback) {
        if ( document.readyState!=='loading' ){
            // document loaded; execute now
            callback();
        } else {
            document.addEventListener('DOMContentLoaded', callback);
        }
    };

    function toggleViz(emtId) {
        const emt = document.getElementById(emtId);
        if ( emt ) {
            if ( emt.style.display==="none" ) {
                emt.style.display="";
            } else {
                emt.style.display="none";
            }
        } else {
            console.warn("Cannot find element with id " + emtId);

        }
    }

    /**
     * Clear all child elements in the passed emt
     * @param emt the element to be cleaned.
     */
    function clearEmt( emt ) {
        while ( emt.hasChildNodes() ){
            emt.childNodes.item(0).remove();
        }
    }

    return {
        makeElement: makeElement,
        makeA: makeA,
        makeLi: makeMakeElement("li"),
        makeButton: makeButton,
        makeTd: makeMakeElement("td"),
        makeImg: makeImg,
        makeDiv: function(options, content) {
            if ( content ) {
                return makeElement("div", options, content) ;
            } else {
                return makeElement("div", {}, options );
            }
        },
        icon: icon,
        buttons: {
            edit:editButton,
            remove: removeButton
        },
        highlight:highlight,
        onEnter:onEnter,
        documentReady:documentReady,
        toggleViz:toggleViz,
        clearEmt:clearEmt

    };
}());
