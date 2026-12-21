import java.net.URI
import java.util.Properties

plugins {
  id("com.android.application")
  id("org.jetbrains.kotlin.android")
  id("com.margelo.nitroui")
}

// App identity comes from the environment or apps/mobile-nitro/.env, so the repo stays domain-neutral.
val dotEnv = Properties().apply {
  val file = rootProject.file("../.env")
  if (file.isFile) file.reader().use { load(it) }
}
fun setting(name: String, default: String): String =
  (providers.environmentVariable(name).orNull ?: dotEnv.getProperty(name))?.trim()?.ifEmpty { null } ?: default

android {
  namespace = "com.example.blog.nitro"
  compileSdk = 36
  ndkVersion = "29.0.14206865"
  defaultConfig {
    applicationId = setting("APP_ID", "com.example.blog.nitro")
    minSdk = 26
    targetSdk = 36
    versionCode = 1
    versionName = "1.0.0"
    manifestPlaceholders["appName"] = setting("APP_NAME", "Blog")
  }
  signingConfigs {
    getByName("debug") {
      storeFile = file("debug.keystore")
      storePassword = "android"
      keyAlias = "androiddebugkey"
      keyPassword = "android"
    }
  }
  buildTypes {
    getByName("debug") {
      signingConfig = signingConfigs.getByName("debug")
    }
    getByName("release") {
      isMinifyEnabled = true
      isShrinkResources = true
      proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
      // The debug key only makes a release build installable for testing. Sign store builds with your own key:
      // https://developer.android.com/studio/publish/app-signing
      signingConfig = signingConfigs.getByName("debug")
    }
  }
}

/**
 * Host for verified App Links: the https host of NITRO_PUBLIC_API_URL. Google verifies nothing else, so any other
 * value registers a reserved host that no link can have.
 */
fun appLinkHost(apiUrl: String?): String {
  val url = apiUrl?.let { runCatching { URI(it.trim()) }.getOrNull() }
  return if (url?.scheme == "https" && url.port == -1 && url.host != null) url.host else "app-links.invalid"
}

androidComponents {
  onVariants { variant ->
    // The NitroUI plugin exposes the public .env values as BuildConfig fields (quoted Java literals).
    val fields = checkNotNull(variant.buildConfigFields) { "NitroUI turns BuildConfig on." }
    val host = fields.map { values ->
      appLinkHost(values["NITRO_PUBLIC_API_URL"]?.value?.toString()?.trim('"'))
    }
    variant.manifestPlaceholders.put("appLinkHost", host)
  }
}

dependencies {
  implementation(project(":runtime"))
}
