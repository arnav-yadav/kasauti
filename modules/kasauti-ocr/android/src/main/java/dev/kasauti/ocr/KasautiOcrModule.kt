package dev.kasauti.ocr

import android.net.Uri
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.devanagari.DevanagariTextRecognizerOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Reads the text in an image on the phone with ML Kit's bundled Devanagari model
 * (which also reads Latin script). Nothing is uploaded.
 */
class KasautiOcrModule : Module() {
  private val recognizer by lazy {
    TextRecognition.getClient(DevanagariTextRecognizerOptions.Builder().build())
  }

  override fun definition() = ModuleDefinition {
    Name("KasautiOcr")

    AsyncFunction("recognizeAsync") { uri: String, promise: Promise ->
      val context = appContext.reactContext
      if (context == null) {
        promise.reject(CodedException("ERR_NO_CONTEXT", "The app is not ready", null))
        return@AsyncFunction
      }
      val image = try {
        InputImage.fromFilePath(context, Uri.parse(uri))
      } catch (e: Exception) {
        promise.reject(CodedException("ERR_IMAGE", e.message ?: "Could not open the image", e))
        return@AsyncFunction
      }
      recognizer.process(image)
        .addOnSuccessListener { result -> promise.resolve(result.text) }
        .addOnFailureListener { e ->
          promise.reject(CodedException("ERR_OCR", e.message ?: "Text recognition failed", e))
        }
    }

    OnDestroy {
      recognizer.close()
    }
  }
}
