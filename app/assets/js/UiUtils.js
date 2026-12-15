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

    var fa = function (iconName) {
        return makeElement("i", {
            classes: ["fa", "fa-" + iconName]
        });
    };

    var editButton = function(cb) {
        return makeButton(cb,
            {classes:["btn","btn-sm","btn-outline-warning"]},
            [ fa("edit"), ""]
        );
    };
    var removeButton = function(cb) {
        return makeButton(cb,
            {classes:["btn","btn-sm","btn-outline-danger"]},
            [ fa("trash"), ""]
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
        fa: fa,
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
