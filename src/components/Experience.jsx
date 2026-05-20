import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { useGLTF, useAnimations } from '@react-three/drei';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register the ScrollTrigger plugin with GSAP
gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const group = useRef();
  
  // Load the GLB file. Extract cameras along with scene and animations.
  const { scene, animations, cameras } = useGLTF('/models/cp.glb');
  
  // Get the 'set' function from React Three Fiber to change the active camera
  const set = useThree((state) => state.set);
  
  // Extract animations and the mixer using drei's helper
  const { actions, mixer } = useAnimations(animations, group);

  // Set the GLB camera as the active camera
  useEffect(() => {
    if (cameras && cameras.length > 0) {
      // Set the first camera found in the GLB as the default camera
      set({ camera: cameras[0] });
    } else {
      console.warn("No camera found in the GLB file!");
    }
  }, [cameras, set]);

  useEffect(() => {
    // Ensure we have animations to play
    if (!animations || animations.length === 0) return;

    // Get the name of the first action (usually the baked camera animation)
    const actionName = Object.keys(actions)[0];
    const action = actions[actionName];
    
    // Start the animation but set timeScale to 0. 
    action.play();
    action.timeScale = 0;

    // Get the total duration of the animation clip
    const duration = action.getClip().duration;

    // Create a GSAP context to safely handle React Strict Mode
    let ctx = gsap.context(() => {
      
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.scroll-wrapper',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
        }
      });

      // Animate the action's time from 0 to duration
      tl.to(action, {
        time: duration,
        ease: 'none',
      });
      
    });

    return () => {
      // Revert the GSAP context to clean up perfectly on unmount
      ctx.revert();
    };
  }, [actions, animations]);

  return <primitive ref={group} object={scene} />;
}

// Preload the model to ensure a smooth user experience
useGLTF.preload('/models/cp.glb');
